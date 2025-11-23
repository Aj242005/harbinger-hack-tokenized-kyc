module gov_id::gov_id_verification {
    use sui::object::{Self, UID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;

    public struct GovIdProfile has key, store {
        id: UID,
        authority: address,
        country: vector<u8>,
        gov_id_type: vector<u8>,
        gov_id_number_hash: vector<u8>,
        storage_hash: vector<u8>,
        is_verified: bool,
        created_at: u64,
        updated_at: u64,
        is_active: bool,
    }

    const E_NOT_AUTHORIZED: u64 = 0;
    const E_INVALID_DATA: u64 = 1;
    const E_INVALID_ID_TYPE: u64 = 2;

    fun vector_eq(v1: &vector<u8>, v2: &vector<u8>): bool {
        if (vector::length(v1) != vector::length(v2)) {
            return false
        };
        let mut i = 0;
        while (i < vector::length(v1)) {
            if (*vector::borrow(v1, i) != *vector::borrow(v2, i)) {
                return false
            };
            i = i + 1;
        };
        true
    }

    fun validate_string(data: &vector<u8>, max_len: u64) {
        assert!(vector::length(data) > 0 && vector::length(data) <= max_len, E_INVALID_DATA);
    }

    fun validate_gov_id_type(country: &vector<u8>, gov_id_type: &vector<u8>) {
        let usa = b"USA";
        let passport = b"Passport";
        let driver_license = b"Driver's License";
        let ssn = b"SSN";

        let india = b"India";
        let aadhaar = b"Aadhaar";
        let pan = b"PAN";
        let voter_id = b"Voter ID";

        if (vector_eq(country, &usa)) {
            assert!(
                vector_eq(gov_id_type, &passport) ||
                vector_eq(gov_id_type, &driver_license) ||
                vector_eq(gov_id_type, &ssn),
                E_INVALID_ID_TYPE
            );
        } else if (vector_eq(country, &india)) {
            assert!(
                vector_eq(gov_id_type, &aadhaar) ||
                vector_eq(gov_id_type, &pan) ||
                vector_eq(gov_id_type, &voter_id),
                E_INVALID_ID_TYPE
            );
        } else {
            assert!(vector_eq(gov_id_type, &passport), E_INVALID_ID_TYPE);
        };
    }

    public entry fun create_gov_id_profile(
        country: vector<u8>,
        gov_id_type: vector<u8>,
        gov_id_number_hash: vector<u8>,
        storage_hash: vector<u8>,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        validate_string(&country, 50);
        validate_string(&gov_id_type, 50);
        validate_string(&gov_id_number_hash, 100);
        validate_string(&storage_hash, 100);
        validate_gov_id_type(&country, &gov_id_type);

        let sender = tx_context::sender(ctx);
        let gov_id_profile = GovIdProfile {
            id: object::new(ctx),
            authority: sender,
            country,
            gov_id_type,
            gov_id_number_hash,
            storage_hash,
            is_verified: false,
            created_at: timestamp,
            updated_at: timestamp,
            is_active: true,
        };
        transfer::transfer(gov_id_profile, sender);
    }

    public entry fun update_storage_hash(
        gov_id_profile: &mut GovIdProfile,
        new_storage_hash: vector<u8>,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        assert!(gov_id_profile.authority == sender, E_NOT_AUTHORIZED);
        validate_string(&new_storage_hash, 100);

        gov_id_profile.storage_hash = new_storage_hash;
        gov_id_profile.updated_at = timestamp;
    }

    public entry fun verify_gov_id(
        gov_id_profile: &mut GovIdProfile,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        assert!(gov_id_profile.authority == sender, E_NOT_AUTHORIZED);

        gov_id_profile.is_verified = true;
        gov_id_profile.updated_at = timestamp;
    }

    public entry fun deactivate_gov_id_profile(
        gov_id_profile: &mut GovIdProfile,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        assert!(gov_id_profile.authority == sender, E_NOT_AUTHORIZED);

        gov_id_profile.is_active = false;
        gov_id_profile.updated_at = timestamp;
    }

    public fun get_authority(gov_id_profile: &GovIdProfile): address {
        gov_id_profile.authority
    }

    public fun get_country(gov_id_profile: &GovIdProfile): vector<u8> {
        gov_id_profile.country
    }

    public fun get_gov_id_type(gov_id_profile: &GovIdProfile): vector<u8> {
        gov_id_profile.gov_id_type
    }

    public fun get_gov_id_number_hash(gov_id_profile: &GovIdProfile): vector<u8> {
        gov_id_profile.gov_id_number_hash
    }

    public fun get_storage_hash(gov_id_profile: &GovIdProfile): vector<u8> {
        gov_id_profile.storage_hash
    }

    public fun is_verified(gov_id_profile: &GovIdProfile): bool {
        gov_id_profile.is_verified
    }

    public fun get_created_at(gov_id_profile: &GovIdProfile): u64 {
        gov_id_profile.created_at
    }

    public fun get_updated_at(gov_id_profile: &GovIdProfile): u64 {
        gov_id_profile.updated_at
    }

    public fun is_active(gov_id_profile: &GovIdProfile): bool {
        gov_id_profile.is_active
    }
}