# main.py
import base64
import binascii
import os
import uuid
from pathlib import Path
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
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

UPLOAD_DIR = (Path(__file__).resolve().parents[2] / "public" / "uploads" / "clients")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = Path(__file__).resolve().parents[2] / "data" / "dev.db"


class ClientCreate(BaseModel):
    naam: str
    email: Optional[str] = None
    dietistId: int


class ClientUpdate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    notes: Optional[str] = None
    gender: Optional[str] = "ONBEKEND"
    dateOfBirth: Optional[str] = None
    dietistId: Optional[int] = None


class MetricCreate(BaseModel):
    lengteCm: Optional[float] = None
    gewichtKg: Optional[float] = None


class PhotoUpload(BaseModel):
    imageBase64: str


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # zodat je dict-achtige resultaten krijgt
    return conn


def serialize_client(row):
    if row is None:
        return None

    data = dict(row)
    data["phone"] = data.get("phonenumber")
    data.pop("phonenumber", None)
    return data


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
        if dietistId is not None:
            cur.execute("SELECT * FROM Client WHERE dietistId = ?", (dietistId,))
        elif id is not None:
            cur.execute("SELECT * FROM Client WHERE id = ?", (id,))
        else:
            cur.execute("SELECT * FROM Client;")
        rows = cur.fetchall()

    return [serialize_client(row) for row in rows]


@app.post("/clients")
async def create_client(payload: ClientCreate):
    with get_db_connection() as conn:
        cur = conn.cursor()
        public_id = f"client-{uuid.uuid4().hex[:12]}"
        cur.execute(
            """
            INSERT INTO Client (name, email, gender, dietistId, publicId)
            VALUES (?, ?, 'ONBEKEND', ?, ?)
            """,
            (payload.naam.strip(), payload.email, payload.dietistId, public_id),
        )
        conn.commit()
        client_id = cur.lastrowid

        cur.execute("SELECT * FROM Client WHERE id = ?", (client_id,))
        row = cur.fetchone()

    return serialize_client(row)


@app.put("/clients/{client_id}")
async def update_client(client_id: int, payload: ClientUpdate):
    with get_db_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT * FROM Client WHERE id = ?", (client_id,))
        existing = cur.fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Client niet gevonden")

        cur.execute(
            """
            UPDATE Client
            SET name = ?, email = ?, phonenumber = ?, dateOfBirth = ?, gender = ?, notes = ?, dietistId = ?
            WHERE id = ?
            """,
            (
                payload.name.strip(),
                payload.email,
                payload.phone,
                payload.dateOfBirth,
                payload.gender or "ONBEKEND",
                payload.notes,
                payload.dietistId if payload.dietistId is not None else existing["dietistId"],
                client_id,
            ),
        )
        conn.commit()

        cur.execute("SELECT * FROM Client WHERE id = ?", (client_id,))
        row = cur.fetchone()

    return serialize_client(row)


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
        if clientId is not None:
            cur.execute("SELECT * FROM Client WHERE id = ?", (clientId,))
        elif dietistId is not None:
            cur.execute("SELECT * FROM Client WHERE dietistId = ?", (dietistId,))
        else:
            cur.execute("SELECT * FROM Client;")
        clients = [serialize_client(r) for r in cur.fetchall()]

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


@app.post("/clients/{client_id}/metrics")
async def create_client_metric(client_id: int, payload: MetricCreate):
    with get_db_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT * FROM Client WHERE id = ?", (client_id,))
        existing = cur.fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Client niet gevonden")

        bmi = None
        if payload.lengteCm and payload.gewichtKg and payload.lengteCm > 0:
            lengte_m = payload.lengteCm / 100
            bmi = round(payload.gewichtKg / (lengte_m * lengte_m), 1)

        cur.execute(
            """
            INSERT INTO bioimpedance_measurements (clientId, weight_kg, bmi)
            VALUES (?, ?, ?)
            """,
            (client_id, payload.gewichtKg, bmi),
        )
        conn.commit()
        metric_id = cur.lastrowid

        cur.execute("SELECT * FROM bioimpedance_measurements WHERE id = ?", (metric_id,))
        row = cur.fetchone()

    return dict(row) if row else None


@app.post("/clients/{client_id}/photo")
async def upload_client_photo(client_id: int, payload: PhotoUpload):
    if "," not in payload.imageBase64:
        raise HTTPException(status_code=400, detail="Ongeldige afbeeldingsdata")

    header, encoded = payload.imageBase64.split(",", 1)
    extension = "png"
    if "image/jpeg" in header:
        extension = "jpg"
    elif "image/webp" in header:
        extension = "webp"

    try:
        image_bytes = base64.b64decode(encoded)
    except binascii.Error as exc:
        raise HTTPException(status_code=400, detail="Base64 afbeelding ongeldig") from exc

    filename = f"client-{client_id}-{uuid.uuid4().hex[:8]}.{extension}"
    file_path = UPLOAD_DIR / filename
    file_path.write_bytes(image_bytes)

    photo_url = f"/uploads/clients/{filename}"

    with get_db_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT * FROM Client WHERE id = ?", (client_id,))
        existing = cur.fetchone()
        if not existing:
            if file_path.exists():
                file_path.unlink()
            raise HTTPException(status_code=404, detail="Client niet gevonden")

        cur.execute(
            "UPDATE Client SET photoUrl = ? WHERE id = ?",
            (photo_url, client_id),
        )
        conn.commit()

    return {"ok": True, "photoUrl": photo_url}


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
