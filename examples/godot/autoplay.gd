extends SceneTree

var failed := false

func check(label: String, ok: bool):
    print("GDA " + JSON.stringify({"name": label, "ok": ok}))
    failed = failed or not ok

func _initialize():
    var gate = preload("res://gate.gd").new()
    root.add_child(gate)
    check("locked", not gate.enter())
    gate.collect()
    check("opens", gate.enter())
    check("single payout", not gate.enter() and gate.score == 1)
    for i in range(5):
        gate.reset()
        check("reset %d" % i, gate.score == 0 and not gate.enter())
        gate.collect()
        check("reopen %d" % i, gate.enter() and gate.score == 1)
    quit(1 if failed else 0)
