# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Of specifieker: ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Hello wes!"}

@app.get("/products")
def get_products():
    products = [
        {"id": 1, "name": "Sjors", "email":"test@gmail.com", "fotoUrl":"/images/sjors.jpg", "dateOfCreation": "2025-09-17T14:30:00Z"},
        {"id": 2, "name": "Maarten", "email":"test@gmail.com", "fotoUrl":"/images/maarten.jpg", "dateOfCreation": "2025-07-11T12:00:00Z"}
    ]
    return products