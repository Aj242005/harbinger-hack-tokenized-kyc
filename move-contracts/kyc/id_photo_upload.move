/// KYC Step 3: ID Photo Upload Module
/// Handles secure storage of ID document photo hashes (front + back)
module kyc::id_photo_upload {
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
    const E_PHOTOS_ALREADY_SUBMITTED: u64 = 2;
    const E_INVALID_HASH: u64 = 3;
    const E_PHOTOS_NOT_FOUND: u64 = 4;
    const E_ALREADY_VERIFIED: u64 = 5;
    const E_EMPTY_HASH: u64 = 6;

    // Status constants
    const STATUS_PENDING: u8 = 0;
    const STATUS_VERIFIED: u8 = 1;
    const STATUS_REJECTED: u8 = 2;

    /// Main KYC registry object
    public struct KYCRegistry has key {
        id: UID,
        admin: address,
        verifiers: vector<address>,
    }

    /// Individual user's ID photos data
    public struct IDPhotosData has key, store {
        id: UID,
        user_address: address,
        front_photo_hash: String,      // IPFS CID or S3 hash of front ID
        back_photo_hash: String,       // IPFS CID or S3 hash of back ID
        submission_time: u64,          // Timestamp when submitted
        last_updated: u64,             // Last update timestamp
        verification_status: u8,       // 0=pending, 1=verified, 2=rejected
        verifier: Option<address>,     // Who verified the photos
        verification_time: Option<u64>, // When verification happened
        metadata: String,              // Additional metadata (JSON format)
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

    // Events
    public struct PhotosSubmittedEvent has copy, drop {
        user: address,
        front_photo_hash: String,
        back_photo_hash: String,
        timestamp: u64,
    }

    public struct PhotosUpdatedEvent has copy, drop {
        user: address,
        old_front_hash: String,
        old_back_hash: String,
        new_front_hash: String,
        new_back_hash: String,
        timestamp: u64,
    }

    public struct PhotosVerifiedEvent has copy, drop {
        user: address,
        verifier: address,
        status: u8,
        timestamp: u64,
    }

    public struct VerifierAddedEvent has copy, drop {
        verifier: address,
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
        };

        let admin_cap = AdminCap {
            id: object::new(ctx),
        };

        transfer::share_object(registry);
        transfer::transfer(admin_cap, admin);
    }

    /// Submit ID photos (Step 3 of KYC)
    public entry fun submit_stage3(
        _registry: &mut KYCRegistry,
        front_photo_hash: vector<u8>,
        back_photo_hash: vector<u8>,
        metadata: vector<u8>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let user = tx_context::sender(ctx);
        let current_time = clock::timestamp_ms(clock);
        
        // Convert bytes to strings
        let front_hash_str = string::utf8(front_photo_hash);
        let back_hash_str = string::utf8(back_photo_hash);
        let metadata_str = string::utf8(metadata);
        
        // Validate hashes are not empty
        assert!(!string::is_empty(&front_hash_str), E_EMPTY_HASH);
        assert!(!string::is_empty(&back_hash_str), E_EMPTY_HASH);
        
        // Create ID photos data object
        let id_photos = IDPhotosData {
            id: object::new(ctx),
            user_address: user,
            front_photo_hash: front_hash_str,
            back_photo_hash: back_hash_str,
            submission_time: current_time,
            last_updated: current_time,
            verification_status: STATUS_PENDING,
            verifier: option::none(),
            verification_time: option::none(),
            metadata: metadata_str,
        };

        // Emit event
        event::emit(PhotosSubmittedEvent {
            user,
            front_photo_hash: front_hash_str,
            back_photo_hash: back_hash_str,
            timestamp: current_time,
        });

        // Transfer ownership to user
        transfer::transfer(id_photos, user);
    }

    /// Update existing ID photos
    public entry fun update_photos(
        id_photos: &mut IDPhotosData,
        new_front_hash: vector<u8>,
        new_back_hash: vector<u8>,
        new_metadata: vector<u8>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let user = tx_context::sender(ctx);
        assert!(id_photos.user_address == user, E_NOT_AUTHORIZED);
        assert!(id_photos.verification_status == STATUS_PENDING, E_ALREADY_VERIFIED);
        
        let current_time = clock::timestamp_ms(clock);
        
        // Store old hashes for event
        let old_front = id_photos.front_photo_hash;
        let old_back = id_photos.back_photo_hash;
        
        // Update with new hashes
        let new_front_str = string::utf8(new_front_hash);
        let new_back_str = string::utf8(new_back_hash);
        let new_metadata_str = string::utf8(new_metadata);
        
        assert!(!string::is_empty(&new_front_str), E_EMPTY_HASH);
        assert!(!string::is_empty(&new_back_str), E_EMPTY_HASH);
        
        id_photos.front_photo_hash = new_front_str;
        id_photos.back_photo_hash = new_back_str;
        id_photos.metadata = new_metadata_str;
        id_photos.last_updated = current_time;

        // Emit event
        event::emit(PhotosUpdatedEvent {
            user,
            old_front_hash: old_front,
            old_back_hash: old_back,
            new_front_hash: new_front_str,
            new_back_hash: new_back_str,
            timestamp: current_time,
        });
    }

    /// Add a new verifier (admin only)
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
            added_by: admin,
            timestamp: current_time,
        });
        
        // Transfer capability to verifier
        transfer::transfer(verifier_cap, verifier_address);
    }

    /// Verify ID photos (verifier only)
    public entry fun verify_photos(
        registry: &KYCRegistry,
        id_photos: &mut IDPhotosData,
        _verifier_cap: &VerifierCap,
        approve: bool, // true = approve, false = reject
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let verifier = tx_context::sender(ctx);
        
        // Check verifier is authorized
        assert!(vector::contains(&registry.verifiers, &verifier), E_NOT_AUTHORIZED);
        assert!(id_photos.verification_status == STATUS_PENDING, E_ALREADY_VERIFIED);
        
        let current_time = clock::timestamp_ms(clock);
        let new_status = if (approve) STATUS_VERIFIED else STATUS_REJECTED;
        
        // Update verification data
        id_photos.verification_status = new_status;
        id_photos.verifier = option::some(verifier);
        id_photos.verification_time = option::some(current_time);
        id_photos.last_updated = current_time;

        // Emit event
        event::emit(PhotosVerifiedEvent {
            user: id_photos.user_address,
            verifier,
            status: new_status,
            timestamp: current_time,
        });
    }

    // View functions
    
    /// Get ID photos data
    public fun get_photos_info(id_photos: &IDPhotosData): (
        address, // user_address
        String,  // front_photo_hash  
        String,  // back_photo_hash
        u64,     // submission_time
        u64,     // last_updated
        u8,      // verification_status
        Option<address>, // verifier
        Option<u64>,     // verification_time
        String   // metadata
    ) {
        (
            id_photos.user_address,
            id_photos.front_photo_hash,
            id_photos.back_photo_hash,
            id_photos.submission_time,
            id_photos.last_updated,
            id_photos.verification_status,
            id_photos.verifier,
            id_photos.verification_time,
            id_photos.metadata
        )
    }

    /// Check if address is a verifier
    public fun is_verifier(registry: &KYCRegistry, addr: address): bool {
        vector::contains(&registry.verifiers, &addr)
    }

    /// Get verification status
    public fun get_verification_status(id_photos: &IDPhotosData): u8 {
        id_photos.verification_status
    }

    /// Get photo hashes
    public fun get_photo_hashes(id_photos: &IDPhotosData): (String, String) {
        (id_photos.front_photo_hash, id_photos.back_photo_hash)
    }

    // Constants for frontend integration
    public fun status_pending(): u8 { STATUS_PENDING }
    public fun status_verified(): u8 { STATUS_VERIFIED }
    public fun status_rejected(): u8 { STATUS_REJECTED }
}