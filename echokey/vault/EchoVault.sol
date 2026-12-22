// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.30;

/// Local experiment only. The contract trusts the approval service's Ethereum account.
/// ML-DSA is checked by the service, never by this contract.
contract EchoVault {
    address public immutable owner;
    address public immutable service;
    uint256 public nonce;
    bytes32 public pending;
    uint256 public deadline;
    event Requested(bytes32 indexed intent, address indexed recipient, uint256 amount, uint256 nonce, uint256 deadline);
    event Released(bytes32 indexed intent);

    constructor(address approver) payable {
        require(block.chainid == 31337, "local chain only");
        require(approver != address(0) && approver != msg.sender, "distinct service required");
        owner = msg.sender;
        service = approver;
    }

    function request(address payable recipient, uint256 amount) external {
        require(msg.sender == owner, "owner only");
        require(recipient != address(0) && recipient != address(this), "bad recipient");
        require(amount > 0 && amount <= address(this).balance, "bad amount");
        ++nonce; // replacing a request cancels the previous one
        deadline = block.timestamp + 5 minutes;
        pending = intentFor(recipient, amount);
        emit Requested(pending, recipient, amount, nonce, deadline);
    }

    function intentFor(address recipient, uint256 amount) public view returns (bytes32) {
        return keccak256(abi.encode("EchoVault-v1", block.chainid, address(this), owner, service,
                                    recipient, amount, nonce, deadline));
    }

    function release(address payable recipient, uint256 amount, bytes32 approved) external {
        require(msg.sender == service, "second approval required");
        require(pending != bytes32(0) && pending == approved, "inactive request");
        require(block.timestamp < deadline, "expired");
        require(approved == intentFor(recipient, amount), "details changed");
        delete pending;
        (bool ok,) = recipient.call{value:amount}("");
        require(ok, "payment failed");
        emit Released(approved);
    }
}
