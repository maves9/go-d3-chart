package main

type Point struct {
    X float64 `json:"x"`
    Y float64 `json:"y"`
}

type TimePoint struct {
    Date  string  `json:"date"`
    Value float64 `json:"value"`
}

type Node struct {
    ID    string `json:"id"`
    Group int    `json:"group,omitempty"`
}

type Link struct {
    Source string `json:"source"`
    Target string `json:"target"`
    Value  int    `json:"value,omitempty"`
}

type Hier struct {
    Name     string `json:"name"`
    Children []Hier `json:"children,omitempty"`
}
