package main

import "time"

// GeneratePoints returns a slice of Points for scatter examples.
func GeneratePoints(n int) []Point {
    pts := make([]Point, 0, n)
    for i := 0; i < n; i++ {
        x := float64(i)
        y := 10 + 5*float64(i%7) + (float64(i%5) - 2)
        pts = append(pts, Point{X: x, Y: y})
    }
    return pts
}

// GenerateLine returns time series data starting at 2020-01-01.
func GenerateLine(days int) []TimePoint {
    start := time.Date(2020, 1, 1, 0, 0, 0, 0, time.UTC)
    arr := make([]TimePoint, 0, days)
    for i := 0; i < days; i++ {
        d := start.AddDate(0, 0, i)
        v := 50 + 10*float64(i%6) + float64((i*i)%7)
        arr = append(arr, TimePoint{Date: d.Format("2006-01-02"), Value: v})
    }
    return arr
}

// GenerateHierarchy returns a small nested hierarchy.
func GenerateHierarchy() Hier {
    return Hier{
        Name: "root",
        Children: []Hier{
            {Name: "branch A", Children: []Hier{{Name: "leaf A1"}, {Name: "leaf A2"}}},
            {Name: "branch B", Children: []Hier{{Name: "leaf B1"}, {Name: "leaf B2"}}},
            {Name: "branch C", Children: []Hier{{Name: "leaf C1"}}},
        },
    }
}

// GenerateGraph returns nodes and links for a force-directed graph.
func GenerateGraph() (nodes []Node, links []Link) {
    nodes = []Node{
        {ID: "1", Group: 1},
        {ID: "2", Group: 1},
        {ID: "3", Group: 2},
        {ID: "4", Group: 2},
        {ID: "5", Group: 3},
    }
    links = []Link{
        {Source: "1", Target: "2", Value: 1},
        {Source: "1", Target: "3", Value: 1},
        {Source: "2", Target: "4", Value: 1},
        {Source: "3", Target: "4", Value: 1},
        {Source: "4", Target: "5", Value: 1},
    }
    return
}
