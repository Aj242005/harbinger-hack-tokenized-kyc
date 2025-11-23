#[test_only]
module digital_kyc::kyc_tests {
    use digital_kyc::kyc::{Self, KYCRecord, AdminCap};
    use sui::test_scenario;
    use std::string;

    #[test]
    fun test_kyc_flow() {
        let admin = @0xABCD;
        let user = @0x1234;
        let scenario_val = test_scenario::begin(admin);
        let scenario = &mut scenario_val;

        // Initialize contract
        test_scenario::next_tx(scenario, admin);
        {
            kyc::init(test_scenario::ctx(scenario));
        };

        // Submit KYC
        test_scenario::next_tx(scenario, user);
        {
            kyc::submit_kyc(string::utf8(b"John Doe"), test_scenario::ctx(scenario));
        };

        // Verify KYC
        test_scenario::next_tx(scenario, admin);
        {
            let admin_cap = test_scenario::take_from_sender<AdminCap>(scenario);
            let kyc_record = test_scenario::take_from_address<KYCRecord>(scenario, user);
            kyc::verify_kyc(&admin_cap, &mut kyc_record, test_scenario::ctx(scenario));
            assert!(kyc::get_kyc_status(&kyc_record) == 1, 0);
            test_scenario::return_to_sender(scenario, admin_cap);
            test_scenario::return_to_address(user, kyc_record);
        };

        test_scenario::end(scenario_val);
    }
}