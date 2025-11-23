/// KYC Step 4: Selfie Upload Module
/// Handles secure storage of selfie photo hash for identity verification
module kyc::selfie_upload {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::event;
    use sui::clock::{Self, Clock};
    use std::string::{Self, String};
    use std::option::{Self, Option};
    use std::vector; 

    // Error codes
    const E_NOT_AUTHORIZED: u64 = 1;
    const E_SELFIE_ALREADY_SUBMITTED: u64 = 2;
    const E_INVALID_HASH: u64 = 3;
    const E_SELFIE_NOT_FOUND: u64 = 4;
    const E_ALREADY_VERIFIED: u64 = 5;
    const E_EMPTY_HASH: u64 = 6;
    const E_VERIFICATION_FAILED: u64 = 7;

    // Status constants
    const STATUS_PENDING: u8 = 0;
    const STATUS_VERIFIED: u8 = 1;
    const STATUS_REJECTED: u8 = 2;
    const STATUS_FACE_MATCH: u8 = 3;    // Passed AI face matching
    const STATUS_FACE_NO_MATCH: u8 = 4; // Failed AI face matching

    /// Main KYC registry object
    public struct KYCRegistry has key {
        id: UID,
        admin: address,
        verifiers: vector<address>,
        ai_verifiers: vector<address>, // For automated face matching
    }

    /// Individual user's selfie data
    public struct SelfieData has key, store {
        id: UID,
        user_address: address,
        selfie_hash: String,           // IPFS CID or S3 hash of selfie
        submission_time: u64,          // Timestamp when submitted
        last_updated: u64,             // Last update timestamp
        verification_status: u8,       // 0=pending, 1=verified, 2=rejected, 3=face_match, 4=no_match
        verifier: Option<address>,     // Who verified the selfie
        verification_time: Option<u64>, // When verification happened
        ai_verification_score: Option<u64>, // AI confidence score (0-100)
        metadata: String,              // Additional metadata (JSON format)
        linked_id_photos: Option<address>, // Reference to Step 3 ID photos for face matching
    }

    /// Capability object for admin operations
    public struct AdminCap has key, store {
        id: UID,
    }

    /// Capability object for verifier operations
    public struct VerifierCap has key, store {
        id: UID,
        verifier_address: address,
    }

    /// Capability object for AI verifier operations
    public struct AIVerifierCap has key, store {
        id: UID,
        ai_verifier_address: address,
    }

    // Events
    public struct SelfieSubmittedEvent has copy, drop {
        user: address,
        selfie_hash: String,
        linked_id_photos: Option<address>,
        timestamp: u64,
    }

    public struct SelfieUpdatedEvent has copy, drop {
        user: address,
        old_selfie_hash: String,
        new_selfie_hash: String,
        timestamp: u64,
    }

    public struct SelfieVerifiedEvent has copy, drop {
        user: address,
        verifier: address,
        status: u8,
        ai_score: Option<u64>,
        timestamp: u64,
    }

    public struct AIVerificationEvent has copy, drop {
        user: address,
        ai_verifier: address,
        face_match_score: u64,
        passed: bool,
        timestamp: u64,
    }

    public struct VerifierAddedEvent has copy, drop {
        verifier: address,
        verifier_type: String, // "human" or "ai"
        added_by: address,
        timestamp: u64,
    }

    /// Initialize the KYC registry
    fun init(ctx: &mut TxContext) {
        let admin = tx_context::sender(ctx);
        
        let registry = KYCRegistry {
            id: object::new(ctx),
            admin,
            verifiers: vector::empty(),
            ai_verifiers: vector::empty(),
        };

        let admin_cap = AdminCap {
            id: object::new(ctx),
        };

        transfer::share_object(registry);
        transfer::transfer(admin_cap, admin);
    }

    /// Submit selfie (Step 4 of KYC)
    public entry fun submit_stage4(
        _registry: &mut KYCRegistry,
        selfie_hash: vector<u8>,
        linked_id_photos_addr: Option<address>, // Optional link to Step 3 photos
        metadata: vector<u8>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let user = tx_context::sender(ctx);
        let current_time = clock::timestamp_ms(clock);
        
        // Convert bytes to strings
        let selfie_hash_str = string::utf8(selfie_hash);
        let metadata_str = string::utf8(metadata);
        
        // Validate hash is not empty
        assert!(!string::is_empty(&selfie_hash_str), E_EMPTY_HASH);
        
        // Create selfie data object
        let selfie_data = SelfieData {
            id: object::new(ctx),
            user_address: user,
            selfie_hash: selfie_hash_str,
            submission_time: current_time,
            last_updated: current_time,
            verification_status: STATUS_PENDING,
            verifier: option::none(),
            verification_time: option::none(),
            ai_verification_score: option::none(),
            metadata: metadata_str,
            linked_id_photos: linked_id_photos_addr,
        };

        // Emit event
        event::emit(SelfieSubmittedEvent {
            user,
            selfie_hash: selfie_hash_str,
            linked_id_photos: linked_id_photos_addr,
            timestamp: current_time,
        });

        // Transfer ownership to user
        transfer::transfer(selfie_data, user);
    }

    /// Update existing selfie
    public entry fun update_selfie(
        selfie_data: &mut SelfieData,
        new_selfie_hash: vector<u8>,
        new_metadata: vector<u8>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let user = tx_context::sender(ctx);
        assert!(selfie_data.user_address == user, E_NOT_AUTHORIZED);
        assert!(selfie_data.verification_status == STATUS_PENDING, E_ALREADY_VERIFIED);
        
        let current_time = clock::timestamp_ms(clock);
        
        // Store old hash for event
        let old_hash = selfie_data.selfie_hash;
        
        // Update with new data
        let new_hash_str = string::utf8(new_selfie_hash);
        let new_metadata_str = string::utf8(new_metadata);
        
        assert!(!string::is_empty(&new_hash_str), E_EMPTY_HASH);
        
        selfie_data.selfie_hash = new_hash_str;
        selfie_data.metadata = new_metadata_str;
        selfie_data.last_updated = current_time;
        
        // Reset verification status to pending after update
        selfie_data.verification_status = STATUS_PENDING;
        selfie_data.verifier = option::none();
        selfie_data.verification_time = option::none();
        selfie_data.ai_verification_score = option::none();

        // Emit event
        event::emit(SelfieUpdatedEvent {
            user,
            old_selfie_hash: old_hash,
            new_selfie_hash: new_hash_str,
            timestamp: current_time,
        });
    }

    /// Add a new human verifier (admin only)
    public entry fun add_verifier(
        registry: &mut KYCRegistry,
        _admin_cap: &AdminCap,
        verifier_address: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let admin = tx_context::sender(ctx);
        assert!(registry.admin == admin, E_NOT_AUTHORIZED);
        
        // Add verifier to list
        vector::push_back(&mut registry.verifiers, verifier_address);
        
        // Create verifier capability
        let verifier_cap = VerifierCap {
            id: object::new(ctx),
            verifier_address,
        };
        
        let current_time = clock::timestamp_ms(clock);
        
        // Emit event
        event::emit(VerifierAddedEvent {
            verifier: verifier_address,
            verifier_type: string::utf8(b"human"),
            added_by: admin,
            timestamp: current_time,
        });
        
        // Transfer capability to verifier
        transfer::transfer(verifier_cap, verifier_address);
    }

    /// Add a new AI verifier (admin only)
    public entry fun add_ai_verifier(
        registry: &mut KYCRegistry,
        _admin_cap: &AdminCap,
        ai_verifier_address: address,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let admin = tx_context::sender(ctx);
        assert!(registry.admin == admin, E_NOT_AUTHORIZED);
        
        // Add AI verifier to list
        vector::push_back(&mut registry.ai_verifiers, ai_verifier_address);
        
        // Create AI verifier capability
        let ai_verifier_cap = AIVerifierCap {
            id: object::new(ctx),
            ai_verifier_address,
        };
        
        let current_time = clock::timestamp_ms(clock);
        
        // Emit event
        event::emit(VerifierAddedEvent {
            verifier: ai_verifier_address,
            verifier_type: string::utf8(b"ai"),
            added_by: admin,
            timestamp: current_time,
        });
        
        // Transfer capability to AI verifier
        transfer::transfer(ai_verifier_cap, ai_verifier_address);
    }

    /// AI face matching verification
    public entry fun ai_face_verification(
        registry: &KYCRegistry,
        selfie_data: &mut SelfieData,
        _ai_verifier_cap: &AIVerifierCap,
        face_match_score: u64, // Score from 0-100
        passed: bool,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let ai_verifier = tx_context::sender(ctx);
        
        // Check AI verifier is authorized
        assert!(vector::contains(&registry.ai_verifiers, &ai_verifier), E_NOT_AUTHORIZED);
        assert!(face_match_score <= 100, E_VERIFICATION_FAILED);
        
        let current_time = clock::timestamp_ms(clock);
        let new_status = if (passed) STATUS_FACE_MATCH else STATUS_FACE_NO_MATCH;
        
        // Update AI verification data
        selfie_data.ai_verification_score = option::some(face_match_score);
        selfie_data.verification_status = new_status;
        selfie_data.last_updated = current_time;

        // Emit event
        event::emit(AIVerificationEvent {
            user: selfie_data.user_address,
            ai_verifier,
            face_match_score,
            passed,
            timestamp: current_time,
        });
    }

    /// Human verify selfie (verifier only)
    public entry fun verify_selfie(
        registry: &KYCRegistry,
        selfie_data: &mut SelfieData,
        _verifier_cap: &VerifierCap,
        approve: bool, // true = approve, false = reject
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let verifier = tx_context::sender(ctx);
        
        // Check verifier is authorized
        assert!(vector::contains(&registry.verifiers, &verifier), E_NOT_AUTHORIZED);
        
        let current_time = clock::timestamp_ms(clock);
        let new_status = if (approve) STATUS_VERIFIED else STATUS_REJECTED;
        
        // Update verification data
        selfie_data.verification_status = new_status;
        selfie_data.verifier = option::some(verifier);
        selfie_data.verification_time = option::some(current_time);
        selfie_data.last_updated = current_time;

        // Emit event
        event::emit(SelfieVerifiedEvent {
            user: selfie_data.user_address,
            verifier,
            status: new_status,
            ai_score: selfie_data.ai_verification_score,
            timestamp: current_time,
        });
    }

    // View functions
    
    /// Get selfie data
    public fun get_selfie_info(selfie_data: &SelfieData): (
        address, // user_address
        String,  // selfie_hash
        u64,     // submission_time
        u64,     // last_updated
        u8,      // verification_status
        Option<address>, // verifier
        Option<u64>,     // verification_time
        Option<u64>,     // ai_verification_score
        String,  // metadata
        Option<address>  // linked_id_photos
    ) {
        (
            selfie_data.user_address,
            selfie_data.selfie_hash,
            selfie_data.submission_time,
            selfie_data.last_updated,
            selfie_data.verification_status,
            selfie_data.verifier,
            selfie_data.verification_time,
            selfie_data.ai_verification_score,
            selfie_data.metadata,
            selfie_data.linked_id_photos
        )
    }

    /// Check if address is a verifier
    public fun is_verifier(registry: &KYCRegistry, addr: address): bool {
        vector::contains(&registry.verifiers, &addr)
    }

    /// Check if address is an AI verifier
    public fun is_ai_verifier(registry: &KYCRegistry, addr: address): bool {
        vector::contains(&registry.ai_verifiers, &addr)
    }

    /// Get verification status
    public fun get_verification_status(selfie_data: &SelfieData): u8 {
        selfie_data.verification_status
    }

    /// Get selfie hash
    public fun get_selfie_hash(selfie_data: &SelfieData): String {
        selfie_data.selfie_hash
    }

    /// Get AI verification score
    public fun get_ai_score(selfie_data: &SelfieData): Option<u64> {
        selfie_data.ai_verification_score
    }

    // Constants for frontend integration
    public fun status_pending(): u8 { STATUS_PENDING }
    public fun status_verified(): u8 { STATUS_VERIFIED }
    public fun status_rejected(): u8 { STATUS_REJECTED }
    public fun status_face_match(): u8 { STATUS_FACE_MATCH }
    public fun status_face_no_match(): u8 { STATUS_FACE_NO_MATCH }
}