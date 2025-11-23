module kyc::kyc_multi_step {
    use sui::object::{Self, UID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;
    use std::string::{Self, String};
    use sui::event;
    use std::option::{Self, Option};
    use sui::clock::{Self, Clock};

    public struct KYCPersonalData has key, store {
        id: UID,
        full_name: String,
        dob: u64,
        country: String,
        email: String,
        status: String,
        owner: address,
        created_at: u64,
    }

    public struct KYCDocumentData has key, store {
        id: UID,
        personal_data_address: address,
        gov_id_type: String,
        gov_id_number_hash: String,
        address_hash: Option<String>,
        ipfs_cid: Option<String>, // ✅ NEW FIELD
        status: String,
        owner: address,
        created_at: u64,
    }

    public struct KYCFullRecord has key {
        id: UID,
        full_name: String,
        dob: u64,
        country: String,
        email: String,
        gov_id_type: String,
        gov_id_number_hash: String,
        address_hash: Option<String>,
        overall_status: String,
        owner: address,
        step1_completed_at: u64,
        step2_completed_at: u64,
    }

    public struct KYCStep1SubmittedEvent has copy, drop {
        personal_data_id: address,
        email: String,
        owner: address,
    }

    public struct KYCStep2SubmittedEvent has copy, drop {
        document_data_id: address,
        personal_data_id: address,
        gov_id_type: String,
        owner: address,
    }

    public struct KYCCompletedEvent has copy, drop {
        full_record_id: address,
        owner: address,
        completion_timestamp: u64,
    }

    const E_INVALID_OWNER: u64 = 1001;
    const E_INVALID_STATUS: u64 = 1002;
    const E_STEP1_NOT_FOUND: u64 = 1003;

    public entry fun submit_step1(
        full_name: vector<u8>,
        dob: u64,
        country: vector<u8>,
        email: vector<u8>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let current_time = clock::timestamp_ms(clock);

        let full_name_str = string::utf8(full_name);
        let country_str = string::utf8(country);
        let email_str = string::utf8(email);

        let personal_data = KYCPersonalData {
            id: object::new(ctx),
            full_name: full_name_str,
            dob,
            country: country_str,
            email: email_str,
            status: string::utf8(b"step1_pending"),
            owner: sender,
            created_at: current_time,
        };

        let personal_data_address = object::uid_to_address(&personal_data.id);

        event::emit(KYCStep1SubmittedEvent {
            personal_data_id: personal_data_address,
            email: personal_data.email,
            owner: sender,
        });

        transfer::transfer(personal_data, sender);
    }

    public entry fun submit_step2(
        personal_data: KYCPersonalData,
        gov_id_type: vector<u8>,
        gov_id_number_hash: vector<u8>,
        address_hash_opt: Option<vector<u8>>,
        ipfs_cid_opt: Option<vector<u8>>, // ✅ New input
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        let current_time = clock::timestamp_ms(clock);

        assert!(personal_data.owner == sender, E_INVALID_OWNER);

        let gov_id_type_str = string::utf8(gov_id_type);
        let gov_id_number_hash_str = string::utf8(gov_id_number_hash);

        let mut address_hash_opt = address_hash_opt;
        let address_hash_str = if (option::is_some(&address_hash_opt)) {
            let hash_bytes = option::extract(&mut address_hash_opt);
            option::some(string::utf8(hash_bytes))
        } else {
            option::none<String>()
        };

        let mut ipfs_cid_opt = ipfs_cid_opt;
        let ipfs_cid = if (option::is_some(&ipfs_cid_opt)) {
            let cid_bytes = option::extract(&mut ipfs_cid_opt);
            option::some(string::utf8(cid_bytes))
        } else {
            option::none<String>()
        };

        let personal_data_address = object::uid_to_address(&personal_data.id);

        let document_data = KYCDocumentData {
            id: object::new(ctx),
            personal_data_address,
            gov_id_type: gov_id_type_str,
            gov_id_number_hash: gov_id_number_hash_str,
            address_hash: address_hash_str,
            ipfs_cid, // ✅ Store the IPFS hash
            status: string::utf8(b"step2_pending"),
            owner: sender,
            created_at: current_time,
        };

        let document_data_address = object::uid_to_address(&document_data.id);

        let full_record = KYCFullRecord {
            id: object::new(ctx),
            full_name: personal_data.full_name,
            dob: personal_data.dob,
            country: personal_data.country,
            email: personal_data.email,
            gov_id_type: document_data.gov_id_type,
            gov_id_number_hash: document_data.gov_id_number_hash,
            address_hash: document_data.address_hash,
            overall_status: string::utf8(b"verification_pending"),
            owner: sender,
            step1_completed_at: personal_data.created_at,
            step2_completed_at: current_time,
        };

        let full_record_address = object::uid_to_address(&full_record.id);

        event::emit(KYCStep2SubmittedEvent {
            document_data_id: document_data_address,
            personal_data_id: personal_data_address,
            gov_id_type: document_data.gov_id_type,
            owner: sender,
        });

        event::emit(KYCCompletedEvent {
            full_record_id: full_record_address,
            owner: sender,
            completion_timestamp: current_time,
        });

        transfer::transfer(document_data, sender);
        transfer::transfer(full_record, sender);

        let KYCPersonalData {
            id,
            full_name: _,
            dob: _,
            country: _,
            email: _,
            status: _,
            owner: _,
            created_at: _
        } = personal_data;
        object::delete(id);
    }

    public entry fun update_kyc_status(
        full_record: &mut KYCFullRecord,
        new_status: vector<u8>,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        assert!(full_record.owner == sender, E_INVALID_OWNER);
        let new_status_str = string::utf8(new_status);
        full_record.overall_status = new_status_str;
    }

    public fun get_kyc_status(full_record: &KYCFullRecord): String {
        full_record.overall_status
    }

    public fun is_kyc_approved(full_record: &KYCFullRecord): bool {
        let approved_status = string::utf8(b"approved");
        full_record.overall_status == approved_status
    }

    public fun get_kyc_owner(full_record: &KYCFullRecord): address {
        full_record.owner
    }

    public fun get_personal_info(full_record: &KYCFullRecord): (String, u64, String, String) {
        (full_record.full_name, full_record.dob, full_record.country, full_record.email)
    }

    public fun get_document_info(full_record: &KYCFullRecord): (String, String, Option<String>) {
        (full_record.gov_id_type, full_record.gov_id_number_hash, full_record.address_hash)
    }

    public fun get_completion_times(full_record: &KYCFullRecord): (u64, u64) {
        (full_record.step1_completed_at, full_record.step2_completed_at)
    }

    public fun get_document_ipfs_cid(document: &KYCDocumentData): Option<String> {
        document.ipfs_cid
    }

    public fun create_optional_string(value: vector<u8>): Option<String> {
        option::some(string::utf8(value))
    }

    public fun create_empty_optional(): Option<String> {
        option::none<String>()
    }
}
