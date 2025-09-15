// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {TouristID} from "../src/TouristID.sol";
import {TouristLogs} from "../src/TouristLogs.sol";

contract DeployScript is Script {
    function run() external {
        // Read admin address from .env
        address admin = vm.parseAddress(vm.envString("ADMIN_ADDRESS"));

        vm.startBroadcast();

        // Deploy contracts
        TouristID tid = new TouristID(admin);
        TouristLogs tlogs = new TouristLogs(address(tid));

        vm.stopBroadcast();

        // Log addresses
        console.log("TouristID deployed at:", address(tid));
        console.log("TouristLogs deployed at:", address(tlogs));
    }
}
