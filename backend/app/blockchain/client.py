from web3 import Web3
from app.config import POLICE_RPC_URL, LAB_RPC_URL, COURT_RPC_URL

def get_web3_clients():
    return {
        "police": Web3(Web3.HTTPProvider(POLICE_RPC_URL)),
        "lab": Web3(Web3.HTTPProvider(LAB_RPC_URL)),
        "court": Web3(Web3.HTTPProvider(COURT_RPC_URL)),
    }
