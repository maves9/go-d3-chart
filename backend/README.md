# go-d3-chart/backend

A minimal Go backend that exposes sample JSON endpoints suitable for use with D3.js examples.

Available endpoints (defaults to port 8080):

- GET /api/points    -> [{x,y}, ...] scatter plot friendly
- GET /api/line      -> [{date,value}, ...] time series
- GET /api/hierarchy -> nested object for d3.hierarchy
- GET /api/graph     -> {nodes:[...], links:[...]} graph for force layout
- GET /               -> JSON listing endpoints

Run locally:

```bash
cd backend
# build
go build -o server .
# or run directly
go run main.go
```

Then open http://localhost:8080/api/points (or any other endpoint).

CORS is permissive for local D3 usage.
