"""Write the animated workflow diagrams. Standard library only."""
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "docs" / "images"
TEXT = {
    "workflow.svg": (
        "Pętla pracy agenta. Odtwórz problem, napisz test, zmień jedną rzecz, sprawdź. Nieudany test wraca do zmiany.",
        [("Odtwórz", "Te same wejścia"), ("Test", "Musi zawieść"), ("Zmiana", "Jedna rzecz"), ("Dowód", "30, 60, 144 FPS")],
        "nie przeszło, wróć do zmiany"),
    "workflow-en.svg": (
        "The agent's loop. Reproduce, write a test, change one thing, check. A failed check returns to the change.",
        [("Reproduce", "Same inputs"), ("Test", "It must fail"), ("Change", "One thing"), ("Proof", "30, 60, 144 FPS")],
        "failed, back to the change"),
}
# Nine second story: 1, 2, 3, 4 fails, back to 3, 4 passes, hold.
ON = [[(0, 11)], [(11, 22)], [(22, 33), (55, 66)], []]


def lit(name, spans, off, on):
    stops = [f"0%{{{on if spans and spans[0][0] == 0 else off}}}"]
    for a, b in spans:
        stops += [f"{max(a, 0.1)}%{{{off if a else on}}}", f"{a + 1.5}%{{{on}}}", f"{b}%{{{on}}}", f"{b + 1.5}%{{{off}}}"]
    return f"@keyframes {name}{{{''.join(stops)}100%{{{off}}}}}"


for filename, (title, cards, back) in TEXT.items():
    xs = [24, 292, 560, 828]
    css = [
        "text{font-family:'Segoe UI',system-ui,-apple-system,'DejaVu Sans',sans-serif}",
        ".t{font-size:25px;font-weight:700;fill:#f5f8fa}.s{font-size:18px;fill:#a9bfd3}.n{font-size:18px;font-weight:700;fill:#ff9d4d}",
        ".c{fill:#101f33;stroke:#2f4a69;stroke-width:2}",
        *[lit(f"k{i}", ON[i], "stroke:#2f4a69;fill:#101f33", "stroke:#55e6ff;fill:#14304a") for i in range(3)],
        "@keyframes k3{0%,33%{stroke:#2f4a69;fill:#101f33}34.5%,44%{stroke:#ff4557;fill:#3a1522}46%,66%{stroke:#2f4a69;fill:#101f33}68%,97%{stroke:#c8ff2e;fill:#22340c}100%{stroke:#2f4a69;fill:#101f33}}",
        *[f"#c{i}{{animation:k{i} 9s infinite}}" for i in range(4)],
        "#dot{fill:#c8ff2e;animation:run 9s infinite cubic-bezier(.5,0,.3,1)}",
        "@keyframes run{0%,9%{transform:translate(138px,136px)}13%,20%{transform:translate(406px,136px)}24%,31%{transform:translate(674px,136px)}35%,42%{transform:translate(942px,136px);fill:#c8ff2e}43%{fill:#ff4557;transform:translate(942px,136px)}47%{transform:translate(942px,190px);fill:#ff4557}53%{transform:translate(674px,190px);fill:#ff4557}56%,64%{transform:translate(674px,136px);fill:#c8ff2e}68%,99%{transform:translate(942px,136px);fill:#c8ff2e}100%{transform:translate(138px,136px)}}",
        "#bad{animation:bad 9s infinite}@keyframes bad{0%,34%{opacity:0}35.5%,45%{opacity:1}47%,100%{opacity:0}}",
        "#good{animation:good 9s infinite}@keyframes good{0%,67%{opacity:0}69%,97%{opacity:1}100%{opacity:0}}",
        "#back{stroke-dasharray:7 7;animation:back 9s infinite linear}@keyframes back{0%,42%{stroke:#3a516b;stroke-dashoffset:0}44%{stroke:#ff4557}55%{stroke:#ff4557;stroke-dashoffset:-70}58%,100%{stroke:#3a516b;stroke-dashoffset:-70}}",
        "@media (prefers-reduced-motion:reduce){*{animation:none!important}#bad,#dot{opacity:0}#c3{stroke:#c8ff2e;fill:#22340c}#back{stroke:#ff9d4d}}",
    ]
    body = []
    for i, (x, (head, sub)) in enumerate(zip(xs, cards)):
        body.append(f'<rect id="c{i}" class="c" x="{x}" y="24" width="228" height="112" rx="16"/>'
                    f'<text class="n" x="{x + 22}" y="58">{i + 1}</text><text class="t" x="{x + 22}" y="89">{head}</text><text class="s" x="{x + 22}" y="117">{sub}</text>')
    arrows = "".join(f'<path d="M{x + 236} 80h20m-7-7 7 7-7 7"/>' for x in xs[:3])
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="232" viewBox="0 0 1080 232" role="img" aria-labelledby="title">'
           f'<title id="title">{title}</title><style>{"".join(css)}</style><rect width="1080" height="232" rx="22" fill="#0a1322"/>{"".join(body)}'
           f'<g fill="none" stroke="#5b7896" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{arrows}</g>'
           f'<path id="back" d="M942 136v54H674v-46" fill="none" stroke="#3a516b" stroke-width="3" stroke-linecap="round"/>'
           f'<text class="s" x="652" y="196" text-anchor="end" fill="#a9bfd3">{back}</text>'
           f'<g id="bad" fill="none" stroke="#ff4557" stroke-width="5" stroke-linecap="round"><path d="M1012 44l18 18m0-18-18 18"/></g>'
           f'<path id="good" d="M1010 54l8 8 15-18" fill="none" stroke="#c8ff2e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<circle id="dot" r="8"/></svg>\n')
    (OUT / filename).write_text(svg, encoding="utf8", newline="\n")
