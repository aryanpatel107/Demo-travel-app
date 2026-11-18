"""
Image Validation Script:
1. Verifies 0 duplicate primary images across all backend seed entities in DbInitializer.cs
2. Tests HTTP status of all image URLs (must be 200 OK)
3. Outputs a formatted visual verification table mapping Module, Entity ID, Title, and Image URL
"""

import re
import sys
import os
import urllib.request
import concurrent.futures
from collections import defaultdict

DB_FILE = os.path.join(os.path.dirname(__file__), '..', 'TravelApp.Api', 'Data', 'DbInitializer.cs')
if not os.path.exists(DB_FILE):
    # Try alternate relative path
    DB_FILE = os.path.abspath('travel-app/TravelApp.Api/Data/DbInitializer.cs')

with open(DB_FILE, 'r', encoding='utf-8') as f:
    text = f.read()

# Pattern for all entity blocks
blocks = re.findall(r'(new\s+(Hotel|Tour|HolidayPackage|TransferService|VisaService|RestaurantItem|FlightOffer|Cruise|BuildPackageItem|CarRental)\s*\{[^;]*?\n\s*\})', text)

items = []
for block, kind in blocks:
    id_m = re.search(r'Id\s*=\s*"([^"]+)"', block)
    eid = id_m.group(1) if id_m else "unknown"
    
    title_m = re.search(r'(?:Title|Name|FlightNumber)\s*=\s*"([^"]+)"', block)
    title = title_m.group(1) if title_m else eid
    
    urls = re.findall(r'https://images\.unsplash\.com/[^\s",]+', block)
    if urls:
        items.append({
            'module': kind,
            'id': eid,
            'title': title,
            'primary_url': urls[0],
            'gallery': urls[1:]
        })

print(f"==================================================")
print(f"IMAGE VALIDATION REPORT")
print(f"==================================================")
print(f"Total entities parsed: {len(items)}")

# 1. Check Duplication
url_counts = defaultdict(list)
for it in items:
    url_counts[it['primary_url']].append(it)

dups = {u: l for u, l in url_counts.items() if len(l) > 1}
if dups:
    print(f"\n[FAIL] Found {len(dups)} duplicate primary image URLs:")
    for u, l in dups.items():
        print(f"  URL: {u}")
        for it in l:
            print(f"    - [{it['module']}] {it['id']}: {it['title']}")
    has_dups = True
else:
    print(f"[PASS] Zero duplicated primary image URLs across {len(items)} items!")
    has_dups = False

# 2. Check HTTP 200
print(f"\nVerifying HTTP 200 for all {len(items)} primary images...")
def check_url(it):
    url = it['primary_url']
    test_url = url + ("" if "?" in url else "?auto=format&fit=crop&w=400&q=50")
    try:
        req = urllib.request.Request(test_url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        with urllib.request.urlopen(req, timeout=8) as resp:
            return it, resp.status, None
    except Exception as e:
        return it, 0, str(e)

http_errors = []
verified_items = []
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as executor:
    results = list(executor.map(check_url, items))

for it, status, err in results:
    if status == 200:
        verified_items.append(it)
    else:
        http_errors.append((it, status, err))

if http_errors:
    print(f"[FAIL] {len(http_errors)} image URLs failed HTTP check:")
    for it, status, err in http_errors:
        print(f"  [{it['module']}] {it['id']}: {status} ({err}) -> {it['primary_url']}")
else:
    print(f"[PASS] All {len(items)} primary image URLs returned HTTP 200 OK!")

# 3. Output Visual Verification Markdown Table
table_lines = [
    "\n### Visual Image Verification Table\n",
    "| Module | ID | Title / Vehicle / Route | Primary Image URL | Status |",
    "| :--- | :--- | :--- | :--- | :--- |"
]
for it in items:
    status_str = "OK (200)" if it not in [e[0] for e in http_errors] else "FAIL"
    table_lines.append(f"| **{it['module']}** | `{it['id']}` | {it['title']} | [View Image]({it['primary_url']}) | {status_str} |")

report_text = "\n".join(table_lines)
out_file = os.path.join(os.path.dirname(__file__), "IMAGE_VERIFICATION.md")
with open(out_file, "w", encoding="utf-8") as f:
    f.write(report_text)
print(f"\nVisual verification table saved to: {out_file}")

if has_dups or http_errors:
    sys.exit(1)
else:
    print("\nALL IMAGE VALIDATION CHECKS PASSED SUCCESSFULLY!")
    sys.exit(0)

