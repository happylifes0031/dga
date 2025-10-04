# main.py
import os
from fastapi import FastAPI


app = FastAPI()


db_path = '../../prisma/dev.db'
if os.path.exists(db_path):
    print("Database bestaat!")
else:
    print("Database bestaat niet.")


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