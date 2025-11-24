# main.py
import os
from fastapi import FastAPI, Query
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
import sqlite3

#uvicorn main:app --host 0.0.0.0 --port 8000 --reload

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Of specifieker: ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


#print(os.path.exists("prisma/dev.db"))

#conn = sqlite3.connect("prisma/dev.db")

#cursor = conn.cursor()

# Voorbeeld: maak een query
#cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")

# Alle tabellen printen
#tables = cursor.fetchall()
#print(tables)
#conn.close()

appointments = [
    {
        "id": 1,
        "titel": "Intakegesprek Sjors",
        "start": "2025-09-20T09:00:00Z",
        "einde": "2025-09-20T10:00:00Z",
        "dietistId": 1,
        "clientId": 1
    },
    {
        "id": 2,
        "titel": "Consultatie Maarten",
        "start": "2025-09-21T11:00:00Z",
        "einde": "2025-09-21T11:30:00Z",
        "dietistId": 2,
        "clientId": 2
    },
    {
        "id": 3,
        "titel": "Follow-up Lisa",
        "start": "2025-09-22T14:00:00Z",
        "einde": "2025-09-22T14:45:00Z",
        "dietistId": 3,
        "clientId": 3
    },
    {
        "id": 4,
        "titel": "Vervolg Daan",
        "start": "2025-09-23T13:00:00Z",
        "einde": "2025-09-23T13:45:00Z",
        "dietistId": 4,
        "clientId": 4
    }
]


def get_db_connection():
    conn = sqlite3.connect("prisma/dev.db")
    conn.row_factory = sqlite3.Row  # zodat je dict-achtige resultaten krijgt
    return conn


@app.get("/")
async def root():
    return {"message": "Python Back-end is running."}


@app.get("/clients")
async def get_clients(
    dietistId: Optional[int] = Query(None),
    id: Optional[int] = Query(None)
):
    with get_db_connection() as conn:
        cur = conn.cursor()
        if id is None:
            cur.execute("SELECT * FROM Client;")
        elif dietistId is not None:
            cur.execute("SELECT * FROM Client WHERE dietistId = ?", (dietistId,))
        else:
            cur.execute("SELECT * FROM Client WHERE id = ?", (id,))
        rows = cur.fetchall()

    return [dict(row) for row in rows]


# --- Optie 3: gecombineerde response (clients + measurements) ---
@app.get("/clients_with_measurements")
async def get_clients_with_measurements(
    dietistId: Optional[int] = Query(None),
    clientId: Optional[int] = Query(None)
):
    """
    Stuurt zowel clients als bioimpedance_measurements terug in één JSON-object.
    """
    with get_db_connection() as conn:
        cur = conn.cursor()

        # Clients
        if dietistId is not None:
            cur.execute("SELECT * FROM Client WHERE dietistId = ?", (dietistId,))
        else:
            cur.execute("SELECT * FROM Client;")
        clients = [dict(r) for r in cur.fetchall()]

        # Measurements (optioneel filteren op clientId)
        if clientId is not None:
            cur.execute("SELECT * FROM bioimpedance_measurements WHERE clientId = ?", (clientId,))
        else:
            cur.execute("SELECT * FROM bioimpedance_measurements;")
        measurements = [dict(r) for r in cur.fetchall()]

    return {
        "clients": clients,
        "bioimpedance_measurements": measurements
    }


@app.get("/dietist")
async def get_dietist(
    id: Optional[int] = Query(None)
):
    with get_db_connection() as connection:
        cursor = connection.cursor()
        if id is not None:
            cursor.execute("SELECT * FROM Dietist WHERE id = ?", (id,))
        else:
            cursor.execute("SELECT * FROM Dietist;")

        rows = cursor.fetchall()

    return [dict(row) for row in rows]


@app.get("/dietist")
async def get_dietist_by_id(
    id: Optional[int] = Query(None)
):
    with get_db_connection() as connection:
        cursor = connection.cursor()
        cursor.execute("SELECT * FROM Dietist WHERE id = ?", (id,))
        row = cursor.fetchone()
    return dict(row) if row else None

@app.get("/appointments")
async def get_appointments(dietistId: Optional[int] = Query(None)):
    if dietistId is not None:
        return [a for a in appointments if a["dietistId"] == dietistId]
    return appointments