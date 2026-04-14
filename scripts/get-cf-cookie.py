#!/usr/bin/env python3
"""
Reads the cf_clearance cookie for hydralinks.cloud from Firefox's SQLite cookie store.
Python3 has sqlite3 built-in — no dependencies needed.
"""
import sqlite3
import shutil
import tempfile
import os
import glob
import sys

def find_firefox_cookies():
    home = os.path.expanduser("~")
    pattern = os.path.join(home, ".mozilla", "firefox", "*.default-release", "cookies.sqlite")
    matches = glob.glob(pattern)
    if matches:
        return matches[0]
    
    # Fallback: any profile with cookies.sqlite
    pattern2 = os.path.join(home, ".mozilla", "firefox", "*", "cookies.sqlite")
    matches2 = glob.glob(pattern2)
    return matches2[0] if matches2 else None

def get_cf_clearance(cookies_file):
    # Copy the file first (Firefox may have it locked with WAL mode)
    with tempfile.NamedTemporaryFile(suffix=".sqlite", delete=False) as tmp:
        tmp_path = tmp.name
    
    try:
        shutil.copy2(cookies_file, tmp_path)
        conn = sqlite3.connect(tmp_path)
        cursor = conn.execute(
            "SELECT value FROM moz_cookies WHERE host LIKE '%hydralinks.cloud%' AND name='cf_clearance' ORDER BY lastAccessed DESC LIMIT 1"
        )
        row = cursor.fetchone()
        conn.close()
        return row[0] if row else None
    finally:
        os.unlink(tmp_path)

cookies_file = find_firefox_cookies()
if not cookies_file:
    print("")
    sys.exit(0)

cookie = get_cf_clearance(cookies_file)
print(cookie or "")
