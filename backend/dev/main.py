# main.py
from fastapi import FastAPI, Query
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Of specifieker: ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

clients = [
    {"id": 1, "dietistId": 1, "name": "Sjors", "email": "sjors-dga@gmail.com", "fotoUrl": "/images/sjors.jpg", "dateOfCreation": "2025-09-17T14:30:00Z"},
    {"id": 2, "dietistId": 2, "name": "Maarten", "email": "maarten@gmail.com", "fotoUrl": "/images/maarten.jpg", "dateOfCreation": "2025-07-11T12:00:00Z"},
    {"id": 3, "dietistId": 3, "name": "Lisa", "email": "lisa@gmail.com", "fotoUrl": "/images/lisa.jpg", "dateOfCreation": "2024-04-10T09:15:00Z"},
    {"id": 4, "dietistId": 4, "name": "Daan", "email": "daan@gmail.com", "fotoUrl": "/images/daan.jpg", "dateOfCreation": "2023-12-05T16:45:00Z"},
    {"id": 5, "dietistId": 1, "name": "Eva", "email": "eva@gmail.com", "fotoUrl": "/images/eva.jpg", "dateOfCreation": "2022-11-22T11:30:00Z"},
    {"id": 6, "dietistId": 2, "name": "Sam", "email": "sam@gmail.com", "fotoUrl": "/images/sam.jpg", "dateOfCreation": "2021-08-19T14:00:00Z"},
    {"id": 7, "dietistId": 3, "name": "Julia", "email": "julia@gmail.com", "fotoUrl": "/images/julia.jpg", "dateOfCreation": "2020-02-15T10:20:00Z"},
    {"id": 8, "dietistId": 4, "name": "Tom", "email": "tom@gmail.com", "fotoUrl": "/images/tom.jpg", "dateOfCreation": "2022-05-30T13:45:00Z"}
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