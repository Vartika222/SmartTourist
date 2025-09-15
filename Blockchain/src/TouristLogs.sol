// SPDX-License-License: MIT
pragma solidity ^0.8.20;

import {TouristID} from "./TouristID.sol";

contract TouristLogs {
    TouristID private touristIdContract;

    struct Incident {
        address tourist;
        string description;
        uint timestamp;
    }

    mapping(string => Incident[]) private regionIncidents;

    event IncidentLogged(
        string indexed region,
        address indexed tourist,
        string description,
        uint timestamp
    );

    constructor(address _touristIdContract) {
        touristIdContract = TouristID(_touristIdContract);
    }

    function logIncident(string calldata _region, string calldata _description) external {
        require(touristIdContract.isRegistered(msg.sender), "Not a registered tourist.");

        Incident memory incident = Incident({
            tourist: msg.sender,
            description: _description,
            timestamp: block.timestamp
        });

        regionIncidents[_region].push(incident);
        emit IncidentLogged(_region, msg.sender, _description, block.timestamp);
    }

    function getIncidentCount(string calldata _region) external view returns (uint) {
        return regionIncidents[_region].length;
    }

    function getIncident(string calldata _region, uint index) external view returns (address, string memory, uint) {
        Incident memory i = regionIncidents[_region][index];
        return (i.tourist, i.description, i.timestamp);
    }

    function getIncidentsByRegion(string calldata _region) external view returns (Incident[] memory) {
        return regionIncidents[_region];
    }
}

