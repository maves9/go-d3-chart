package main

import (
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "testing"
)

func setupMux() *http.ServeMux {
    mux := http.NewServeMux()
    mux.HandleFunc("/api/points", withCORS(pointsHandler))
    mux.HandleFunc("/api/line", withCORS(lineHandler))
    mux.HandleFunc("/api/hierarchy", withCORS(hierarchyHandler))
    mux.HandleFunc("/api/graph", withCORS(graphHandler))
    mux.HandleFunc("/", withCORS(indexHandler))
    return mux
}

func TestPointsRoute(t *testing.T) {
    mux := setupMux()
    req := httptest.NewRequest("GET", "/api/points", nil)
    rr := httptest.NewRecorder()
    mux.ServeHTTP(rr, req)

    if rr.Code != http.StatusOK {
        t.Fatalf("expected status 200, got %d", rr.Code)
    }
    if ct := rr.Header().Get("Content-Type"); ct != "application/json" {
        t.Fatalf("expected content-type application/json, got %q", ct)
    }

    var pts []Point
    if err := json.Unmarshal(rr.Body.Bytes(), &pts); err != nil {
        t.Fatalf("error decoding points json: %v", err)
    }
    if len(pts) != 50 {
        t.Fatalf("expected 50 points, got %d", len(pts))
    }
}

func TestLineRoute(t *testing.T) {
    mux := setupMux()
    req := httptest.NewRequest("GET", "/api/line", nil)
    rr := httptest.NewRecorder()
    mux.ServeHTTP(rr, req)

    if rr.Code != http.StatusOK {
        t.Fatalf("expected status 200, got %d", rr.Code)
    }
    var arr []TimePoint
    if err := json.Unmarshal(rr.Body.Bytes(), &arr); err != nil {
        t.Fatalf("error decoding line json: %v", err)
    }
    if len(arr) != 30 {
        t.Fatalf("expected 30 datapoints, got %d", len(arr))
    }
    if arr[0].Date != "2020-01-01" {
        t.Fatalf("unexpected first date: %s", arr[0].Date)
    }
}

func TestHierarchyRoute(t *testing.T) {
    mux := setupMux()
    req := httptest.NewRequest("GET", "/api/hierarchy", nil)
    rr := httptest.NewRecorder()
    mux.ServeHTTP(rr, req)

    if rr.Code != http.StatusOK {
        t.Fatalf("expected status 200, got %d", rr.Code)
    }
    var h Hier
    if err := json.Unmarshal(rr.Body.Bytes(), &h); err != nil {
        t.Fatalf("error decoding hierarchy json: %v", err)
    }
    if h.Name != "root" {
        t.Fatalf("expected root name 'root', got %q", h.Name)
    }
    if len(h.Children) != 3 {
        t.Fatalf("expected 3 children, got %d", len(h.Children))
    }
}

func TestGraphRoute(t *testing.T) {
    mux := setupMux()
    req := httptest.NewRequest("GET", "/api/graph", nil)
    rr := httptest.NewRecorder()
    mux.ServeHTTP(rr, req)

    if rr.Code != http.StatusOK {
        t.Fatalf("expected status 200, got %d", rr.Code)
    }
    var payload struct {
        Nodes []Node `json:"nodes"`
        Links []Link `json:"links"`
    }
    if err := json.Unmarshal(rr.Body.Bytes(), &payload); err != nil {
        t.Fatalf("error decoding graph json: %v", err)
    }
    if len(payload.Nodes) != 5 {
        t.Fatalf("expected 5 nodes, got %d", len(payload.Nodes))
    }
    if len(payload.Links) != 5 {
        t.Fatalf("expected 5 links, got %d", len(payload.Links))
    }
}

func TestIndexRouteAndOptions(t *testing.T) {
    mux := setupMux()

    // Index
    req := httptest.NewRequest("GET", "/", nil)
    rr := httptest.NewRecorder()
    mux.ServeHTTP(rr, req)
    if rr.Code != http.StatusOK {
        t.Fatalf("expected status 200 for index, got %d", rr.Code)
    }
    var routes map[string]string
    if err := json.Unmarshal(rr.Body.Bytes(), &routes); err != nil {
        t.Fatalf("error decoding index json: %v", err)
    }
    if _, ok := routes["/api/points"]; !ok {
        t.Fatalf("index did not include /api/points")
    }

    // OPTIONS preflight should return 204
    optReq := httptest.NewRequest("OPTIONS", "/api/points", nil)
    optRR := httptest.NewRecorder()
    mux.ServeHTTP(optRR, optReq)
    if optRR.Code != http.StatusNoContent {
        t.Fatalf("expected 204 for OPTIONS, got %d", optRR.Code)
    }
}
