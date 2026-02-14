from web3 import Web3
from app.blockchain.client import get_web3_clients
from app.config import EVIDENCE_CONTRACT_ADDRESS

# ABI for getEvidence() that returns a STRUCT
EVIDENCE_ABI = [
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "evidenceId",
                "type": "string"
            }
        ],
        "name": "getEvidence",
        "outputs": [
            {
                "components": [
                    {
                        "internalType": "string",
                        "name": "evidenceHash",
                        "type": "string"
                    },
                    {
                        "internalType": "string",
                        "name": "filePointer",
                        "type": "string"
                    },
                    {
                        "internalType": "address",
                        "name": "uploader",
                        "type": "address"
                    },
                    {
                        "internalType": "uint256",
                        "name": "timestamp",
                        "type": "uint256"
                    }
                ],
                "internalType": "struct EvidenceRegistry.Evidence",
                "name": "",
                "type": "tuple"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    }
]

def get_evidence_from_domain(domain: str, evidence_id: str):
    web3_clients = get_web3_clients()

    if domain not in web3_clients:
        raise ValueError("Invalid domain")

    web3 = web3_clients[domain]

    contract = web3.eth.contract(
        address=Web3.to_checksum_address(EVIDENCE_CONTRACT_ADDRESS),
        abi=EVIDENCE_ABI
    )

    evidence = contract.functions.getEvidence(evidence_id).call()

    return {
        "evidence_hash": evidence[0],
        "file_pointer": evidence[1],
        "uploader": evidence[2],
        "timestamp": evidence[3],
    }
