"""Stamp site.js and styles.css links with a hash of each file, so browsers
never run an old copy with a new page.

Run after changing either file:  python3 version.py
Check only (fails if stale):     python3 version.py --check
"""
import glob, hashlib, os, re, sys

os.chdir(os.path.dirname(os.path.abspath(__file__)))
stale = []
for page in sorted(glob.glob("**/*.html", recursive=True)):
    old = new = open(page, encoding="utf-8").read()
    for name in ("site.js", "styles.css"):
        tag = hashlib.sha256(open(name, "rb").read()).hexdigest()[:10]
        new, count = re.subn(r'((?:src|href)="(?:/|\.\./)?%s)(?:\?v=\w+)?"' % re.escape(name), r'\g<1>?v=%s"' % tag, new)
        if count != 1:
            sys.exit(f"{page}: expected one link to {name}, found {count}")
    if new != old:
        stale.append(page)
        if "--check" not in sys.argv:
            open(page, "w", encoding="utf-8").write(new)
if stale and "--check" in sys.argv:
    sys.exit("Stale: " + ", ".join(stale) + ". Run python3 version.py")
print("Updated: " + ", ".join(stale) if stale else "Up to date")
