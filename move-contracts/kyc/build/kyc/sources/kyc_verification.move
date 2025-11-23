module kyc::kyc_verification {
    use sui::object::{Self, UID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;

    // KycProfile struct with public visibility
    public struct KycProfile has key, store {
        id: UID,
        authority: address,
        full_name: vector<u8>,
        date_of_birth: vector<u8>,
        country: vector<u8>,
        email: vector<u8>,
        ipfs_hash: vector<u8>,
        vc_hash: vector<u8>,
        vc_verified: bool,
        created_at: u64,
        updated_at: u64,
        is_active: bool,
    }

    // Error codes
    const E_NOT_AUTHORIZED: u64 = 0;
    const E_INVALID_DATA: u64 = 1;

    // Helper function to validate string length (vector<u8>)
    fun validate_string(data: &vector<u8>, max_len: u64) {
        assert!(vector::length(data) > 0 && vector::length(data) <= max_len, E_INVALID_DATA);
    }

    // Create a KYC profile
    public entry fun create_kyc_profile(
        full_name: vector<u8>,
        date_of_birth: vector<u8>,
        country: vector<u8>,
        email: vector<u8>,
        ipfs_hash: vector<u8>,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        validate_string(&full_name, 100);
        validate_string(&date_of_birth, 20);
        validate_string(&country, 50);
        validate_string(&email, 100);
        validate_string(&ipfs_hash, 100);

        let sender = tx_context::sender(ctx);
        let kyc_profile = KycProfile {
            id: object::new(ctx),
            authority: sender,
            full_name,
            date_of_birth,
            country,
            email,
            ipfs_hash,
            vc_hash: vector::empty(),
            vc_verified: false,
            created_at: timestamp,
            updated_at: timestamp,
            is_active: true,
        };
        transfer::transfer(kyc_profile, sender);
    }

    // Update the IPFS hash of a KYC profile
    public entry fun update_kyc_profile(
        kyc_profile: &mut KycProfile,
        new_ipfs_hash: vector<u8>,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        assert!(kyc_profile.authority == sender, E_NOT_AUTHORIZED);
        validate_string(&new_ipfs_hash, 100);

        kyc_profile.ipfs_hash = new_ipfs_hash;
        kyc_profile.updated_at = timestamp;
    }

    // Verify Verifiable Credential
    public entry fun verify_vc(
        kyc_profile: &mut KycProfile,
        vc_hash: vector<u8>,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        assert!(kyc_profile.authority == sender, E_NOT_AUTHORIZED);
        validate_string(&vc_hash, 100);

        kyc_profile.vc_hash = vc_hash;
        kyc_profile.vc_verified = true;
        kyc_profile.updated_at = timestamp;
    }

    // Deactivate a KYC profile
    public entry fun deactivate_kyc_profile(
        kyc_profile: &mut KycProfile,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        assert!(kyc_profile.authority == sender, E_NOT_AUTHORIZED);

        kyc_profile.is_active = false;
        kyc_profile.updated_at = timestamp;
    }

    // Getter functions for KycProfile fields
    public fun get_authority(kyc_profile: &KycProfile): address {
        kyc_profile.authority
    }

    public fun get_full_name(kyc_profile: &KycProfile): vector<u8> {
        kyc_profile.full_name
    }

    public fun get_date_of_birth(kyc_profile: &KycProfile): vector<u8> {
        kyc_profile.date_of_birth
    }

    public fun get_country(kyc_profile: &KycProfile): vector<u8> {
        kyc_profile.country
    }

    public fun get_email(kyc_profile: &KycProfile): vector<u8> {
        kyc_profile.email
    }

    public fun get_ipfs_hash(kyc_profile: &KycProfile): vector<u8> {
        kyc_profile.ipfs_hash
    }

    public fun get_vc_hash(kyc_profile: &KycProfile): vector<u8> {
        kyc_profile.vc_hash
    }

    public fun is_vc_verified(kyc_profile: &KycProfile): bool {
        kyc_profile.vc_verified
    }

    public fun get_created_at(kyc_profile: &KycProfile): u64 {
        kyc_profile.created_at
    }

    public fun get_updated_at(kyc_profile: &KycProfile): u64 {
        kyc_profile.updated_at
    }

    public fun is_active(kyc_profile: &KycProfile): bool {
        kyc_profile.is_active
    }
}