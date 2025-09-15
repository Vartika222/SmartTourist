// SPDX-License-License: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {TouristID} from "../src/TouristID.sol";
import {TouristLogs} from "../src/TouristLogs.sol";

contract TouristTests is Test {
    TouristID tid;
    TouristLogs tlogs;
    address admin = address(0xABCD);
    address tourist = address(0xBEEF);
    address tourist2 = address(0xDEAD);
    address stranger = address(0xCAFE);

    // Constants for Northeast regions and descriptions
    string constant REGION_ASSAM = "Assam";
    string constant REGION_MEGHALAYA = "Meghalaya";
    string constant DESC_1 = "Lost item";
    string constant DESC_2 = "Found item";
    string constant DESC_3 = "Trail issue";
    string constant DESC_4 = "Emergency";

    // Event definitions (for reference)
    event TouristIDIssued(uint256 indexed tokenId, address indexed tourist);
    event TouristIDRevoked(uint256 indexed tokenId, address indexed tourist);
    event IncidentLogged(string indexed region, address indexed tourist, string description, uint timestamp);

    function setUp() public {
        tid = new TouristID(admin);
        tlogs = new TouristLogs(address(tid));
    }

    function testIssueAndLog() public {
        vm.startPrank(admin);
        uint256 validUntil = block.timestamp + 1 days;
        tid.issueId(tourist, "kyc1", "trip1", "em1", validUntil);
        vm.stopPrank();

        assertTrue(tid.isRegistered(tourist));

        vm.prank(tourist);
        tlogs.logIncident(REGION_ASSAM, DESC_1);

        uint count = tlogs.getIncidentCount(REGION_ASSAM);
        assertEq(count, 1);

        (address t, string memory desc, uint ts) = tlogs.getIncident(REGION_ASSAM, 0);
        assertEq(t, tourist);
        assertEq(desc, DESC_1);
        assertTrue(ts > 0);
    }

    function testNonRegisteredCannotLog() public {
        vm.prank(stranger);
        vm.expectRevert(bytes("Not a registered tourist."));
        tlogs.logIncident(REGION_MEGHALAYA, DESC_4);
    }

    function testExpiration() public {
        vm.startPrank(admin);
        uint256 validUntil = block.timestamp + 1 days;
        tid.issueId(tourist, "kyc1", "trip1", "em1", validUntil);
        uint256 tokenId = 1;

        assertTrue(tid.isValid(tokenId));
        vm.warp(block.timestamp + 2 days);
        assertFalse(tid.isValid(tokenId));
        assertFalse(tid.isRegistered(tourist));
        vm.stopPrank();
    }

    function testNonTransferable() public {
        vm.startPrank(admin);
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
        uint256 tokenId = 1;
        vm.stopPrank();

        vm.prank(tourist);
        vm.expectRevert(bytes("Tourist ID is non-transferable"));
        // No need to check return value; ERC721 transferFrom reverts on failure
        tid.transferFrom(tourist, stranger, tokenId);
    }

    function testCannotIssueDuplicateID() public {
        vm.startPrank(admin);
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
        vm.expectRevert(bytes("Tourist already has an ID"));
        tid.issueId(tourist, "kyc2", "trip2", "em2", block.timestamp + 1 days);
        vm.stopPrank();
    }

    function testNonAuthorityCannotIssue() public {
        vm.prank(stranger);
        vm.expectRevert();
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
    }

    function testNonAuthorityCannotRevoke() public {
        vm.startPrank(admin);
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
        uint256 tokenId = 1;
        vm.stopPrank();

        vm.prank(stranger);
        vm.expectRevert();
        tid.revokeId(tokenId);
    }

    function testNonAuthorityCannotGetTouristInfo() public {
        vm.startPrank(admin);
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
        uint256 tokenId = 1;
        vm.stopPrank();

        vm.prank(stranger);
        vm.expectRevert();
        tid.getTouristInfo(tokenId);
    }

    function testGetTouristInfo() public {
        vm.startPrank(admin);
        string memory kycHash = "kyc1";
        string memory tripHash = "trip1";
        string memory emergencyHash = "em1";
        uint256 validUntil = block.timestamp + 1 days;
        tid.issueId(tourist, kycHash, tripHash, emergencyHash, validUntil);
        uint256 tokenId = 1;

        TouristID.TouristInfo memory info = tid.getTouristInfo(tokenId);
        assertEq(info.kycHash, kycHash);
        assertEq(info.tripHash, tripHash);
        assertEq(info.emergencyHash, emergencyHash);
        assertEq(info.validUntil, validUntil);
        assertTrue(info.active);
        vm.stopPrank();
    }

    function testInvalidTokenID() public {
        vm.prank(admin);
        vm.expectRevert(bytes("Invalid ID"));
        tid.getTouristInfo(999);
        assertFalse(tid.isValid(999));
    }

    function testMultipleIncidents() public {
        vm.startPrank(admin);
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
        tid.issueId(tourist2, "kyc2", "trip2", "em2", block.timestamp + 1 days);
        vm.stopPrank();

        vm.startPrank(tourist);
        tlogs.logIncident(REGION_ASSAM, DESC_1);
        tlogs.logIncident(REGION_ASSAM, DESC_2);
        tlogs.logIncident(REGION_MEGHALAYA, DESC_3);
        vm.stopPrank();

        vm.prank(tourist2);
        tlogs.logIncident(REGION_ASSAM, DESC_4);

        assertEq(tlogs.getIncidentCount(REGION_ASSAM), 3);
        assertEq(tlogs.getIncidentCount(REGION_MEGHALAYA), 1);

        TouristLogs.Incident[] memory incidents = tlogs.getIncidentsByRegion(REGION_ASSAM);
        assertEq(incidents.length, 3);
        assertEq(incidents[0].tourist, tourist);
        assertEq(incidents[0].description, DESC_1);
        assertEq(incidents[1].description, DESC_2);
        assertEq(incidents[2].tourist, tourist2);
        assertEq(incidents[2].description, DESC_4);

        incidents = tlogs.getIncidentsByRegion(REGION_MEGHALAYA);
        assertEq(incidents.length, 1);
        assertEq(incidents[0].tourist, tourist);
        assertEq(incidents[0].description, DESC_3);
    }

    function testEmptyRegion() public view {
        assertEq(tlogs.getIncidentCount("Arunachal Pradesh"), 0);
        TouristLogs.Incident[] memory incidents = tlogs.getIncidentsByRegion("Arunachal Pradesh");
        assertEq(incidents.length, 0);
    }

    function testInvalidIncidentIndex() public {
        vm.startPrank(admin);
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
        vm.stopPrank();

        vm.prank(tourist);
        tlogs.logIncident(REGION_ASSAM, DESC_1);

        vm.expectRevert();
        tlogs.getIncident(REGION_ASSAM, 1);
    }

    function testLogIncidentEvent() public {
        vm.startPrank(admin);
        tid.issueId(tourist, "kyc1", "trip1", "em1", block.timestamp + 1 days);
        vm.stopPrank();

        vm.prank(tourist);
        vm.expectEmit(address(tlogs));
        emit IncidentLogged(REGION_ASSAM, tourist, DESC_1, block.timestamp);
        tlogs.logIncident(REGION_ASSAM, DESC_1);
    }

    function testSupportsInterface() public view {
        assertTrue(tid.supportsInterface(0x80ac58cd)); // ERC721
        assertTrue(tid.supportsInterface(0x7965db0b)); // AccessControl
    }
}


