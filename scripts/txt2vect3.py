from collections import deque
import re
import sys
import win32com.client
from win32com.client import VARIANT
from pythoncom import VT_ARRAY, VT_VARIANT

AI_DOCUMENT_RGB_COLOR = 1  # From enum AiDocumentColorSpace
COLORS = {}
PX_SIZE = 6


def va(items):
    """Wrap a Python list as a COM Variant array."""
    return VARIANT(VT_ARRAY | VT_VARIANT, items)


def get_rgb_color(name, r, g, b):
    """Return a cached Illustrator RGBColor COM object for the given color name."""
    if name not in COLORS:
        new_rgb_color = win32com.client.Dispatch("Illustrator.RGBColor")
        new_rgb_color.Red = r
        new_rgb_color.Green = g
        new_rgb_color.Blue = b
        COLORS[name] = new_rgb_color
    return COLORS[name]


def get_dim(first_line):
    """Extract image (width, height) from the ImageMagick txt header line."""
    flf = re.compile(r'# ImageMagick pixel enumeration: (\d+),(\d+),.*')
    mat = flf.match(first_line)
    if mat:
        return int(mat.group(1), 10), int(mat.group(2), 10)
    return None, None


def trace_component_loops(pixels, grid, width, height, target_col):
    """Extract outer and inner (hole) closed boundary loops from connected pixels,
    retaining only corner vertices where the path direction changes.
    """
    # Direction definitions in image coordinates:
    # 0 = Right (+x), 1 = Down (+y), 2 = Left (-x), 3 = Up (-y)
    edge_map = {}  # key: (vx, vy) -> list of edge dicts
    all_edges = []

    def add_edge(x1, y1, x2, y2, direction):
        key = (x1, y1)
        if key not in edge_map:
            edge_map[key] = []
        edge = {
            'from_x': x1,
            'from_y': y1,
            'to_x': x2,
            'to_y': y2,
            'direction': direction,
            'used': False
        }
        edge_map[key].append(edge)
        all_edges.append(edge)

    # 1. Enumerate boundary edges clockwise where adjacent to a different color or image border
    for px, py in pixels:
        # Top edge (y - 1)
        if py == 0 or grid[py - 1][px] != target_col:
            add_edge(px, py, px + 1, py, 0)
        # Right edge (x + 1)
        if px == width - 1 or grid[py][px + 1] != target_col:
            add_edge(px + 1, py, px + 1, py + 1, 1)
        # Bottom edge (y + 1)
        if py == height - 1 or grid[py + 1][px] != target_col:
            add_edge(px + 1, py + 1, px, py + 1, 2)
        # Left edge (x - 1)
        if px == 0 or grid[py][px - 1] != target_col:
            add_edge(px, py + 1, px, py, 3)

    # 2. Connect edges into closed loops and record only corner vertices
    loops = []
    for start_edge in all_edges:
        if start_edge['used']:
            continue

        points = []
        curr = start_edge

        while curr is not None and not curr['used']:
            curr['used'] = True
            next_key = (curr['to_x'], curr['to_y'])
            candidates = edge_map.get(next_key)
            next_edge = None

            if candidates:
                # Prioritize right turn -> straight -> left turn to avoid self-intersection
                # at diagonal pinch vertices
                turn_priority = [
                    (curr['direction'] + 1) % 4,  # Right turn
                    curr['direction'],            # Straight
                    (curr['direction'] + 3) % 4   # Left turn
                ]
                for desired_dir in turn_priority:
                    for cand in candidates:
                        if not cand['used'] and cand['direction'] == desired_dir:
                            next_edge = cand
                            break
                    if next_edge is not None:
                        break

                # Check if the loop closes back to start_edge
                if next_edge is None:
                    for cand in candidates:
                        if cand is start_edge:
                            next_edge = start_edge
                            break

            if next_edge is None:
                break

            # Convert corner vertices where direction changes into Illustrator coordinates
            if next_edge['direction'] != curr['direction']:
                points.append([
                    PX_SIZE * curr['to_x'],
                    PX_SIZE * (height - curr['to_y'])
                ])

            if next_edge is start_edge:
                break
            curr = next_edge

        if len(points) >= 3:
            loops.append(points)

    return loops


def txt2vect(doc, txt_file):
    """Parse an ImageMagick txt pixel dump and generate vectorized paths in Illustrator."""
    lf = re.compile(r'(\d+),(\d+): \([,\d]+\)  (#([\dA-F]{2})([\dA-F]{2})([\dA-F]{2})) .+')

    with open(txt_file, 'r') as f:
        width, height = get_dim(f.readline())
        if width is None:
            raise IOError("Invalid file header")

        # Create black background rectangle
        bg = doc.PathItems.Rectangle(PX_SIZE * height, 0, PX_SIZE * width, PX_SIZE * height)
        black = win32com.client.Dispatch("Illustrator.GrayColor")
        black.Gray = 100.0
        bg.FillColor = black

        # Initialize 2D pixel grid and visited array
        grid = [['#000000' for _ in range(width)] for _ in range(height)]
        visited = [[False for _ in range(width)] for _ in range(height)]

        # Dictionary mapping hex color strings to Illustrator GroupItem objects
        color_groups = {}

        # Load all pixels into memory
        for line in f:
            mat = lf.match(line)
            if mat:
                px = int(mat.group(1), 10)
                py = int(mat.group(2), 10)
                col = mat.group(3)
                r = int(mat.group(4), 16)
                g = int(mat.group(5), 16)
                b = int(mat.group(6), 16)

                if 0 <= px < width and 0 <= py < height:
                    grid[py][px] = col
                    if col != '#000000':
                        get_rgb_color(col, r, g, b)

    # Generate vector paths per 4-connected component
    dx = (1, 0, -1, 0)
    dy = (0, 1, 0, -1)

    for sy in range(height):
        for sx in range(width):
            target_col = grid[sy][sx]
            if target_col == '#000000' or visited[sy][sx]:
                continue

            # Collect adjacent pixels of the same color via BFS
            pixels = []
            queue = deque([(sx, sy)])
            visited[sy][sx] = True

            while queue:
                cx, cy = queue.popleft()
                pixels.append((cx, cy))

                for d in range(4):
                    nx = cx + dx[d]
                    ny = cy + dy[d]
                    if 0 <= nx < width and 0 <= ny < height:
                        if not visited[ny][nx] and grid[ny][nx] == target_col:
                            visited[ny][nx] = True
                            queue.append((nx, ny))

            # Trace contours and simplify collinear vertices
            loops = trace_component_loops(pixels, grid, width, height, target_col)
            if not loops:
                continue

            # Get or create the group for this color
            if target_col not in color_groups:
                grp = doc.GroupItems.Add()
                grp.Name = target_col
                color_groups[target_col] = grp
            target_group = color_groups[target_col]
            fill_col = COLORS[target_col]

            if len(loops) == 1:
                # Single polygon without holes
                pi = target_group.PathItems.Add()
                pi.Closed = True
                pi.SetEntirePath(va([va(pt) for pt in loops[0]]))
                pi.FillColor = fill_col
                pi.Stroked = False
            else:
                # Polygon with holes: create as a compound path
                comp = target_group.CompoundPathItems.Add()
                for loop in loops:
                    sub_pi = comp.PathItems.Add()
                    sub_pi.Closed = True
                    sub_pi.SetEntirePath(va([va(pt) for pt in loop]))
                    sub_pi.FillColor = fill_col
                    sub_pi.Stroked = False


if __name__ == '__main__':
    if len(sys.argv) == 2:
        app = win32com.client.Dispatch("Illustrator.Application")
        doc = app.Documents.Add(AI_DOCUMENT_RGB_COLOR, 595.2756, 841.8898)
        doc.DefaultStroked = False
        doc.DefaultFilled = True
        txt2vect(doc, sys.argv[1])
    else:
        print("usage: %s magick-txt-file" % (sys.argv[0]), file=sys.stderr)
