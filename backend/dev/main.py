# main.py
import os
from fastapi import FastAPI, Query
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
import sqlite3


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Of specifieker: ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


print(os.path.exists("prisma/dev.db"))

conn = sqlite3.connect("prisma/dev.db")

cursor = conn.cursor()

# Voorbeeld: maak een query
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")

# Alle tabellen printen
tables = cursor.fetchall()
print(tables)

conn.close()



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

clients = [
    {"id": 1, "dietistId": 1, "name": "Sjors", "email": "sjors-dga@gmail.com", "fotoUrl": "/images/sjors.jpg", "dateOfCreation": "2025-09-17T14:30:00Z"},
    {"id": 2, "dietistId": 2, "name": "Maarten", "email": "maarten@gmail.com", "fotoUrl": "/images/maarten.jpg", "dateOfCreation": "2025-07-11T12:00:00Z"},
    {"id": 3, "dietistId": 3, "name": "Lisa", "email": "lisa@gmail.com", "fotoUrl": "/images/lisa.png", "dateOfCreation": "2024-04-10T09:15:00Z"},
    {"id": 4, "dietistId": 4, "name": "Daan", "email": "daan@gmail.com", "fotoUrl": "/images/daan.png", "dateOfCreation": "2023-12-05T16:45:00Z"},
    {"id": 5, "dietistId": 1, "name": "Eva", "email": "eva@gmail.com", "fotoUrl": "/images/eva.png", "dateOfCreation": "2022-11-22T11:30:00Z"},
    {"id": 6, "dietistId": 2, "name": "Sam", "email": "sam@gmail.com", "fotoUrl": "/images/sam.png", "dateOfCreation": "2021-08-19T14:00:00Z"},
    {"id": 7, "dietistId": 3, "name": "Julia", "email": "julia@gmail.com", "fotoUrl": "/images/julia.png", "dateOfCreation": "2020-02-15T10:20:00Z"},
    {"id": 8, "dietistId": 4, "name": "Tom", "email": "tom@gmail.com", "fotoUrl": "/images/tom.png", "dateOfCreation": "2022-05-30T13:45:00Z"}
]

@app.get("/")
async def root():
    return {"message": "Hello wes!"}

@app.get("/clients")
async def get_clients(
    dietistId: Optional[int] = Query(None),
    id: Optional[int] = Query(None)
):
    result = clients
    if dietistId is not None:
        result = [c for c in result if c["dietistId"] == dietistId]
    if id is not None:
        result = [c for c in result if c["id"] == id]
    return result

@app.get("/dietist")
def get_dietist():
    dietist = [
        {"id": 1, "name": "annemarie", "email":"annemarie@gmail.com", "fotoUrl":"/images/annemarie.avif", "dateOfCreation": "2020-09-17T14:30:00Z"},
        {"id": 2, "name": "chantal", "email":"chantal@gmail.com", "fotoUrl":"/images/chantal.avif", "dateOfCreation": "2023-06-11T12:00:00Z"},
        {"id": 3, "name": "ilse", "email":"ilse@gmail.com", "fotoUrl":"/images/ilse.avif", "dateOfCreation": "2019-12-31T14:30:00Z"},
        {"id": 4, "name": "marcella", "email":"marcella@gmail.com", "fotoUrl":"/images/marcella.avif", "dateOfCreation": "2021-01-01T12:00:00Z"}
    ]
    return dietist

@app.get("/appointments")
async def get_appointments(dietistId: Optional[int] = Query(None)):
    if dietistId is not None:
        return [a for a in appointments if a["dietistId"] == dietistId]
    return appointments