from fastapi import APIRouter, WebSocket
import json
import asyncio
from collections import deque
import heapq
import math

router = APIRouter()

@router.websocket("/solve/{algorithm}")
async def websocket_endpoint(websocket: WebSocket, algorithm: str):
    await websocket.accept()
    try:
        data = await websocket.receive_text()
        payload = json.loads(data)
        grid = payload['grid']
        start = tuple(payload['start'])
        end = tuple(payload['end'])
        
        rows = len(grid)
        cols = len(grid[0])
        
        async def send_visit(node):
            await websocket.send_json({"type": "visit", "node": node})
            await asyncio.sleep(0.01) # Visualize speed

        path = []
        if algorithm == 'bfs':
            path = await bfs(grid, start, end, rows, cols, send_visit)
        elif algorithm == 'dfs':
            path = await dfs(grid, start, end, rows, cols, send_visit)
        elif algorithm == 'dijkstra':
            path = await dijkstra(grid, start, end, rows, cols, send_visit)
        elif algorithm == 'astar':
            path = await astar(grid, start, end, rows, cols, send_visit)
        elif algorithm == 'aco':
             # Simplified ACO for demo
            path = await bfs(grid, start, end, rows, cols, send_visit)

        if path:
            await websocket.send_json({"type": "path", "path": path})
        
    except Exception as e:
        print(f"Error: {e}")
    finally:
        await websocket.close()

async def bfs(grid, start, end, rows, cols, send_visit):
    queue = deque([start])
    visited = set([start])
    parent = {}
    
    while queue:
        curr = queue.popleft()
        if curr == end:
            break
        
        await send_visit(curr)
        
        for dr, dc in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            nr, nc = curr[0] + dr, curr[1] + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != 1 and (nr, nc) not in visited:
                visited.add((nr, nc))
                parent[(nr, nc)] = curr
                queue.append((nr, nc))
                
    return reconstruct_path(parent, start, end)

async def dfs(grid, start, end, rows, cols, send_visit):
    stack = [start]
    visited = set([start])
    parent = {}
    
    while stack:
        curr = stack.pop()
        if curr == end:
            break
        
        await send_visit(curr)
        
        for dr, dc in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            nr, nc = curr[0] + dr, curr[1] + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != 1 and (nr, nc) not in visited:
                visited.add((nr, nc))
                parent[(nr, nc)] = curr
                stack.append((nr, nc))
                
    return reconstruct_path(parent, start, end)

async def dijkstra(grid, start, end, rows, cols, send_visit):
    pq = [(0, start)]
    distances = {start: 0}
    parent = {}
    visited = set()

    while pq:
        d, curr = heapq.heappop(pq)
        
        if curr in visited: continue
        visited.add(curr)
        
        if curr == end: break
        
        await send_visit(curr)
        
        for dr, dc in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            nr, nc = curr[0] + dr, curr[1] + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != 1:
                new_dist = d + 1
                if new_dist < distances.get((nr, nc), float('inf')):
                    distances[(nr, nc)] = new_dist
                    parent[(nr, nc)] = curr
                    heapq.heappush(pq, (new_dist, (nr, nc)))
                    
    return reconstruct_path(parent, start, end)

async def astar(grid, start, end, rows, cols, send_visit):
    def heuristic(a, b):
        return abs(a[0] - b[0]) + abs(a[1] - b[1])

    pq = [(0, start)]
    g_score = {start: 0}
    parent = {}
    visited = set()

    while pq:
        _, curr = heapq.heappop(pq)
        
        if curr in visited: continue
        visited.add(curr)
        
        if curr == end: break
        
        await send_visit(curr)
        
        for dr, dc in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            nr, nc = curr[0] + dr, curr[1] + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != 1:
                tentative_g = g_score[curr] + 1
                if tentative_g < g_score.get((nr, nc), float('inf')):
                    parent[(nr, nc)] = curr
                    g_score[(nr, nc)] = tentative_g
                    f_score = tentative_g + heuristic((nr, nc), end)
                    heapq.heappush(pq, (f_score, (nr, nc)))
                    
    return reconstruct_path(parent, start, end)

def reconstruct_path(parent, start, end):
    path = []
    curr = end
    while curr in parent:
        path.append(curr)
        curr = parent[curr]
    if path:
        path.append(start)
        path.reverse()
    return path
