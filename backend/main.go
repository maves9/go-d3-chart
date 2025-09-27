package main

import (
	"encoding/json"
	"log"
	"net/http"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/points", withCORS(pointsHandler))
	mux.HandleFunc("/api/line", withCORS(lineHandler))
	mux.HandleFunc("/api/hierarchy", withCORS(hierarchyHandler))
	mux.HandleFunc("/api/graph", withCORS(graphHandler))
	mux.HandleFunc("/", withCORS(indexHandler))

	addr := ":8080"
	log.Printf("server starting on %s", addr)
	log.Fatal(http.ListenAndServe(addr, mux))
}

func withCORS(h http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		h(w, r)
	}
}

func indexHandler(w http.ResponseWriter, r *http.Request) {
	routes := map[string]string{
		"/api/points":    "Scatter/points sample: [{x,y}, ...]",
		"/api/line":      "Time series sample: [{date,value}, ...]",
		"/api/hierarchy": "Nested hierarchy for d3.hierarchy",
		"/api/graph":     "Graph nodes/links for force layout",
	}
	writeJSON(w, routes)
}

func pointsHandler(w http.ResponseWriter, r *http.Request) {
	pts := GeneratePoints(50)
	writeJSON(w, pts)
}

func lineHandler(w http.ResponseWriter, r *http.Request) {
	arr := GenerateLine(30)
	writeJSON(w, arr)
}

func hierarchyHandler(w http.ResponseWriter, r *http.Request) {
	root := GenerateHierarchy()
	writeJSON(w, root)
}

func graphHandler(w http.ResponseWriter, r *http.Request) {
	nodes, links := GenerateGraph()
	writeJSON(w, map[string]interface{}{"nodes": nodes, "links": links})
}

func writeJSON(w http.ResponseWriter, v interface{}) {
	w.Header().Set("Content-Type", "application/json")
	enc := json.NewEncoder(w)
	enc.SetIndent("", "  ")
	if err := enc.Encode(v); err != nil {
		log.Printf("error encoding json: %v", err)
	}
}
