// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Base402 Sepolia Arena Fee
/// @notice Non-custodial ERC-8021 quest arena for Base Sepolia (chain id 84532).
///         Quest calls accept a fixed test ETH fee and forward it immediately to
///         the immutable payTo address. The contract never holds user funds,
///         never requests token approvals, and never asks for eth_sign.
contract Base402SepoliaArenaFee {
    bytes16 private constant ERC8021_MARKER = 0x80218021802180218021802180218021;
    uint8 private constant SCHEMA_0 = 0x00;
    uint8 private constant QUEST_CHECK_IN = 1 << 0;
    uint8 private constant QUEST_CO_BUILD = 1 << 1;
    uint8 private constant QUEST_BATCH = 1 << 2;
    uint8 private constant QUEST_SPONSORED = 1 << 3;
    uint8 private constant KIND_BUILDER_PASS = 1;
    uint8 private constant KIND_BOSS_BADGE = 2;

    bytes32 private constant EIP712_DOMAIN_TYPEHASH =
        keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");
    bytes32 private constant BOSS_VOUCHER_TYPEHASH =
        keccak256("BossVoucher(address builder,string builderCode,uint256 nonce,uint256 deadline)");
    bytes32 private constant NAME_HASH = keccak256("Base402SepoliaArenaFee");
    bytes32 private constant VERSION_HASH = keccak256("1");

    string public constant name = "Base402 Sepolia Arena Fee";
    string public constant symbol = "B402F";

    address public immutable voucherSigner;
    address public immutable payTo;
    uint256 public immutable feeWei;

    mapping(address => uint8) public completedMask;
    mapping(address => uint256) public pendingBatchBlock;
    mapping(uint256 => bool) public usedNonces;

    mapping(address => uint256) public builderPassId;
    mapping(address => uint256) public bossBadgeId;
    mapping(uint256 => uint8) public tokenKind;
    mapping(uint256 => string) public tokenBuilderCode;
    mapping(uint256 => uint8) public tokenQuestMask;

    uint256 public nextTokenId = 1;

    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;

    event AttributedCheckIn(address indexed builder, string codes);
    event CoBuildRecorded(address indexed builder, bytes32 indexed projectId, string codes);
    event BatchQuestCompleted(address indexed builder, string codes);
    event SponsoredCallRecorded(address indexed builder, string codes);
    event BuilderPassMinted(address indexed builder, uint256 indexed tokenId, string builderCode, uint8 questMask);
    event BossBadgeMinted(address indexed builder, uint256 indexed tokenId, string builderCode, uint256 nonce);
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);

    error MissingErc8021Suffix();
    error InvalidErc8021Suffix();
    error NeedTwoBuilderCodes();
    error BatchStepMismatch();
    error NotSponsored();
    error NeedTwoQuests();
    error AlreadyMinted();
    error Soulbound();
    error InvalidVoucher();
    error ExpiredVoucher();
    error NonceUsed();
    error ZeroAddress();
    error InvalidBuilderCode();
    error NonexistentToken();
    error WrongFee();
    error FeeForwardFailed();
    error UnexpectedEth();

    constructor(address voucherSigner_, address payTo_, uint256 feeWei_) {
        if (voucherSigner_ == address(0) || payTo_ == address(0)) revert ZeroAddress();
        if (feeWei_ == 0) revert WrongFee();
        voucherSigner = voucherSigner_;
        payTo = payTo_;
        feeWei = feeWei_;
    }

    receive() external payable {
        revert UnexpectedEth();
    }

    fallback() external payable {
        revert UnexpectedEth();
    }

    /// @notice Quest 1: prove a valid ERC-8021 Schema 0 suffix on-chain.
    function claimAttributionCheckIn() external payable {
        string memory codes = _extractSchema0Codes();
        completedMask[msg.sender] |= QUEST_CHECK_IN;
        emit AttributedCheckIn(msg.sender, codes);
        _collectAndForwardFee();
    }

    /// @notice Quest 2: record a co-build that carries at least two Builder Codes.
    function recordCoBuild(bytes32 projectId) external payable {
        string memory codes = _extractSchema0Codes();
        if (_countNonEmptyCodes(bytes(codes)) < 2) revert NeedTwoBuilderCodes();
        completedMask[msg.sender] |= QUEST_CO_BUILD;
        emit CoBuildRecorded(msg.sender, projectId, codes);
        _collectAndForwardFee();
    }

    /// @notice Quest 3 step A: open a batch window for EIP-5792 or sequential EOA fallback.
    function stepBatchA() external payable {
        _extractSchema0Codes();
        pendingBatchBlock[msg.sender] = block.number + 1;
        _collectAndForwardFee();
    }

    /// @notice Quest 3 step B: close the batch after step A.
    ///         Same-block EIP-5792 batches and later sequential EOA fallback calls both succeed.
    function stepBatchB() external payable {
        string memory codes = _extractSchema0Codes();
        if (pendingBatchBlock[msg.sender] == 0) revert BatchStepMismatch();
        pendingBatchBlock[msg.sender] = 0;
        completedMask[msg.sender] |= QUEST_BATCH;
        emit BatchQuestCompleted(msg.sender, codes);
        _collectAndForwardFee();
    }

    /// @notice Quest 4: prove Smart Account / Paymaster execution (msg.sender != tx.origin).
    function recordSponsoredCall() external payable {
        string memory codes = _extractSchema0Codes();
        if (msg.sender == tx.origin) revert NotSponsored();
        completedMask[msg.sender] |= QUEST_SPONSORED;
        emit SponsoredCallRecorded(msg.sender, codes);
        _collectAndForwardFee();
    }

    /// @notice Quest 5: mint a soulbound Builder Pass after any two quests.
    function mintBuilderPass() external payable returns (uint256 tokenId) {
        string memory codes = _extractSchema0Codes();
        if (_popcount(completedMask[msg.sender]) < 2) revert NeedTwoQuests();
        if (builderPassId[msg.sender] != 0) revert AlreadyMinted();

        tokenId = _mintSoulbound(msg.sender, KIND_BUILDER_PASS, _primaryCode(codes), completedMask[msg.sender]);
        builderPassId[msg.sender] = tokenId;
        emit BuilderPassMinted(msg.sender, tokenId, tokenBuilderCode[tokenId], completedMask[msg.sender]);
        _collectAndForwardFee();
    }

    /// @notice Combined boss quest: EIP-712 x402 voucher plus ERC-8021 suffix.
    function claimBossBadge(
        string calldata builderCode,
        uint256 nonce,
        uint256 deadline,
        bytes calldata signature
    ) external payable returns (uint256 tokenId) {
        string memory codes = _extractSchema0Codes();
        if (!_isBuilderCode(bytes(builderCode))) revert InvalidBuilderCode();
        if (!_codesContain(codes, builderCode)) revert InvalidBuilderCode();
        if (block.timestamp > deadline) revert ExpiredVoucher();
        if (usedNonces[nonce]) revert NonceUsed();
        if (bossBadgeId[msg.sender] != 0) revert AlreadyMinted();

        bytes32 digest = _hashBossVoucher(msg.sender, builderCode, nonce, deadline);
        address recovered = _recover(digest, signature);
        if (recovered != voucherSigner) revert InvalidVoucher();

        usedNonces[nonce] = true;
        tokenId = _mintSoulbound(msg.sender, KIND_BOSS_BADGE, builderCode, completedMask[msg.sender]);
        bossBadgeId[msg.sender] = tokenId;
        emit BossBadgeMinted(msg.sender, tokenId, builderCode, nonce);
        _collectAndForwardFee();
    }

    function completedQuestCount(address builder) external view returns (uint256) {
        return _popcount(completedMask[builder]);
    }

    function balanceOf(address owner) external view returns (uint256) {
        if (owner == address(0)) revert ZeroAddress();
        return _balances[owner];
    }

    function ownerOf(uint256 tokenId) public view returns (address owner) {
        owner = _owners[tokenId];
        if (owner == address(0)) revert NonexistentToken();
    }

    function tokenURI(uint256 tokenId) external view returns (string memory) {
        address owner = ownerOf(tokenId);
        uint8 kind = tokenKind[tokenId];
        string memory title = kind == KIND_BOSS_BADGE ? "Base402 Boss SBT" : "Base402 Builder Pass";
        string memory code = tokenBuilderCode[tokenId];
        string memory mask = _toString(tokenQuestMask[tokenId]);
        string memory svg = string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360">',
            '<rect width="360" height="360" fill="#05070D"/>',
            '<rect x="24" y="24" width="312" height="312" fill="none" stroke="#0052FF" stroke-width="4"/>',
            '<text x="36" y="80" fill="#3DFFF3" font-size="18" font-family="monospace">BASE402 SEPOLIA FEE</text>',
            '<text x="36" y="130" fill="#EEF3FF" font-size="22" font-family="monospace">',
            title,
            "</text>",
            '<text x="36" y="180" fill="#C8FF3D" font-size="16" font-family="monospace">',
            code,
            "</text>",
            '<text x="36" y="220" fill="#8B95B0" font-size="14" font-family="monospace">mask ',
            mask,
            "</text>",
            '<text x="36" y="300" fill="#8B95B0" font-size="12" font-family="monospace">soulbound erc-721</text>',
            "</svg>"
        );
        string memory json = string.concat(
            '{"name":"',
            title,
            '","description":"Non-transferable Base402 Sepolia Arena Fee soulbound token.","image":"data:image/svg+xml;base64,',
            _base64(bytes(svg)),
            '","attributes":[{"trait_type":"kind","value":"',
            kind == KIND_BOSS_BADGE ? "boss" : "builder-pass",
            '"},{"trait_type":"builderCode","value":"',
            code,
            '"},{"trait_type":"questMask","value":"',
            mask,
            '"},{"trait_type":"owner","value":"',
            _toHexAddress(owner),
            '"}]}'
        );
        return string.concat("data:application/json;base64,", _base64(bytes(json)));
    }

    function approve(address, uint256) external pure {
        revert Soulbound();
    }

    function setApprovalForAll(address, bool) external pure {
        revert Soulbound();
    }

    function getApproved(uint256 tokenId) external view returns (address) {
        ownerOf(tokenId);
        return address(0);
    }

    function isApprovedForAll(address, address) external pure returns (bool) {
        return false;
    }

    function transferFrom(address, address, uint256) external pure {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256) external pure {
        revert Soulbound();
    }

    function safeTransferFrom(address, address, uint256, bytes calldata) external pure {
        revert Soulbound();
    }

    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return
            interfaceId == 0x01ffc9a7 || // ERC-165
            interfaceId == 0x80ac58cd || // ERC-721
            interfaceId == 0x5b5e139f; // ERC-721 Metadata
    }

    function DOMAIN_SEPARATOR() public view returns (bytes32) {
        return keccak256(abi.encode(EIP712_DOMAIN_TYPEHASH, NAME_HASH, VERSION_HASH, block.chainid, address(this)));
    }

    function hashBossVoucher(
        address builder,
        string calldata builderCode,
        uint256 nonce,
        uint256 deadline
    ) external view returns (bytes32) {
        return _hashBossVoucher(builder, builderCode, nonce, deadline);
    }

    /// @dev Forwards the exact configured fee to payTo and never retains ETH.
    function _collectAndForwardFee() internal {
        if (msg.value != feeWei) revert WrongFee();
        (bool ok, ) = payTo.call{value: msg.value}("");
        if (!ok) revert FeeForwardFailed();
    }

    /// @dev Reads ERC-8021 Schema 0 from trailing msg.data:
    ///      codes || codesLength (1) || schemaId 0x00 || 16-byte marker.
    function _extractSchema0Codes() internal pure returns (string memory codes) {
        bytes calldata data = msg.data;
        uint256 len = data.length;
        if (len < 18) revert MissingErc8021Suffix();

        bytes16 marker;
        assembly {
            marker := calldataload(sub(calldatasize(), 16))
        }
        if (marker != ERC8021_MARKER) revert MissingErc8021Suffix();

        uint8 schemaId = uint8(data[len - 17]);
        if (schemaId != SCHEMA_0) revert InvalidErc8021Suffix();

        uint8 codesLength = uint8(data[len - 18]);
        if (codesLength == 0 || len < 18 + uint256(codesLength)) revert InvalidErc8021Suffix();

        bytes calldata raw = data[len - 18 - codesLength:len - 18];
        if (_countNonEmptyCodes(raw) == 0) revert InvalidErc8021Suffix();
        codes = string(raw);
    }

    function _countNonEmptyCodes(bytes memory raw) internal pure returns (uint256 count) {
        if (raw.length == 0) return 0;
        uint256 current = 0;
        count = 1;
        for (uint256 i = 0; i < raw.length; i++) {
            uint8 b = uint8(raw[i]);
            if (b > 0x7f) return 0;
            if (b == 0x2c) {
                if (current == 0) return 0;
                current = 0;
                count += 1;
            } else {
                current += 1;
            }
        }
        if (current == 0) return 0;
    }

    function _codesContain(string memory codes, string memory builderCode) internal pure returns (bool) {
        bytes memory hay = bytes(codes);
        bytes memory needle = bytes(builderCode);
        if (needle.length == 0 || hay.length < needle.length) return false;

        uint256 start = 0;
        for (uint256 i = 0; i <= hay.length; i++) {
            if (i == hay.length || hay[i] == 0x2c) {
                if (i - start == needle.length) {
                    bool matched = true;
                    for (uint256 j = 0; j < needle.length; j++) {
                        if (hay[start + j] != needle[j]) {
                            matched = false;
                            break;
                        }
                    }
                    if (matched) return true;
                }
                start = i + 1;
            }
        }
        return false;
    }

    function _primaryCode(string memory codes) internal pure returns (string memory) {
        bytes memory raw = bytes(codes);
        uint256 end = raw.length;
        for (uint256 i = 0; i < raw.length; i++) {
            if (raw[i] == 0x2c) {
                end = i;
                break;
            }
        }
        bytes memory primary = new bytes(end);
        for (uint256 i = 0; i < end; i++) {
            primary[i] = raw[i];
        }
        return string(primary);
    }

    function _isBuilderCode(bytes memory code) internal pure returns (bool) {
        if (code.length == 0 || code.length > 32) return false;
        for (uint256 i = 0; i < code.length; i++) {
            uint8 b = uint8(code[i]);
            bool ok = (b >= 0x61 && b <= 0x7a) || (b >= 0x30 && b <= 0x39) || b == 0x5f;
            if (!ok) return false;
        }
        return true;
    }

    function _mintSoulbound(
        address to,
        uint8 kind,
        string memory builderCode,
        uint8 questMask
    ) internal returns (uint256 tokenId) {
        tokenId = nextTokenId++;
        _owners[tokenId] = to;
        _balances[to] += 1;
        tokenKind[tokenId] = kind;
        tokenBuilderCode[tokenId] = builderCode;
        tokenQuestMask[tokenId] = questMask;
        emit Transfer(address(0), to, tokenId);
    }

    function _hashBossVoucher(
        address builder,
        string memory builderCode,
        uint256 nonce,
        uint256 deadline
    ) internal view returns (bytes32) {
        bytes32 structHash = keccak256(
            abi.encode(BOSS_VOUCHER_TYPEHASH, builder, keccak256(bytes(builderCode)), nonce, deadline)
        );
        return keccak256(abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR(), structHash));
    }

    function _recover(bytes32 digest, bytes calldata signature) internal pure returns (address) {
        if (signature.length != 65) revert InvalidVoucher();
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := calldataload(signature.offset)
            s := calldataload(add(signature.offset, 32))
            v := byte(0, calldataload(add(signature.offset, 64)))
        }
        if (v < 27) v += 27;
        if (v != 27 && v != 28) revert InvalidVoucher();
        if (uint256(s) > 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0) {
            revert InvalidVoucher();
        }
        address recovered = ecrecover(digest, v, r, s);
        if (recovered == address(0)) revert InvalidVoucher();
        return recovered;
    }

    function _popcount(uint8 mask) internal pure returns (uint256 count) {
        for (uint8 bit = 0; bit < 4; bit++) {
            if (mask & (1 << bit) != 0) count += 1;
        }
    }

    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + (value % 10)));
            value /= 10;
        }
        return string(buffer);
    }

    function _toHexAddress(address account) internal pure returns (string memory) {
        bytes16 hexSymbols = "0123456789abcdef";
        bytes memory buffer = new bytes(42);
        buffer[0] = "0";
        buffer[1] = "x";
        uint160 value = uint160(account);
        for (uint256 i = 41; i > 1; i--) {
            buffer[i] = hexSymbols[value & 0xf];
            value >>= 4;
        }
        return string(buffer);
    }

    function _base64(bytes memory data) internal pure returns (string memory) {
        if (data.length == 0) return "";
        string memory table = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        uint256 encodedLen = 4 * ((data.length + 2) / 3);
        bytes memory result = new bytes(encodedLen);
        bytes memory tableBytes = bytes(table);

        uint256 i;
        uint256 j;
        for (; i + 3 <= data.length; i += 3) {
            uint256 n = (uint256(uint8(data[i])) << 16) | (uint256(uint8(data[i + 1])) << 8) | uint256(uint8(data[i + 2]));
            result[j++] = tableBytes[(n >> 18) & 63];
            result[j++] = tableBytes[(n >> 12) & 63];
            result[j++] = tableBytes[(n >> 6) & 63];
            result[j++] = tableBytes[n & 63];
        }
        if (i < data.length) {
            uint256 n = uint256(uint8(data[i])) << 16;
            result[j++] = tableBytes[(n >> 18) & 63];
            if (i + 1 < data.length) {
                n |= uint256(uint8(data[i + 1])) << 8;
                result[j++] = tableBytes[(n >> 12) & 63];
                result[j++] = tableBytes[(n >> 6) & 63];
                result[j++] = "=";
            } else {
                result[j++] = tableBytes[(n >> 12) & 63];
                result[j++] = "=";
                result[j++] = "=";
            }
        }
        return string(result);
    }
}
