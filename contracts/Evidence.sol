// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract EvidenceRegistry {

    struct EvidenceRecord {
        string domain;
        string evidenceHash;
        string filePointer;
        address uploader;
        uint256 timestamp;
    }

    mapping(string => EvidenceRecord[]) private evidenceLogs;

    event EvidenceUploaded(
        string evidenceId,
        string domain,
        string evidenceHash,
        address uploader,
        uint256 timestamp
    );

    function uploadEvidence(
        string memory evidenceId,
        string memory domain,
        string memory evidenceHash,
        string memory filePointer
    ) public {
        evidenceLogs[evidenceId].push(
            EvidenceRecord(
                domain,
                evidenceHash,
                filePointer,
                msg.sender,
                block.timestamp
            )
        );

        emit EvidenceUploaded(
            evidenceId,
            domain,
            evidenceHash,
            msg.sender,
            block.timestamp
        );
    }

    function getEvidenceLogs(string memory evidenceId)
        public
        view
        returns (EvidenceRecord[] memory)
    {
        return evidenceLogs[evidenceId];
    }
}
