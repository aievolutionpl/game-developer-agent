extends Node

var score := 0
var key := false

func reset():
    score = 0
    key = false

func collect():
    key = true

func enter() -> bool:
    if not key or score > 0:
        return false
    score += 1
    return true
