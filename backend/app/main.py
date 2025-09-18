# main.py
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "Hello sjors!"}

@app.get("/products")
def get_products():
    products = [
        {"id": 1, "name": "Appel", "created-at": 0.99},
        {"id": 2, "name": "Peer", "created-at": 1.29}
    ]
    return products