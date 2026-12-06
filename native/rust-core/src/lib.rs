//! VulZero shared edge core (Rust + UniFFI)
//!
//! Designed to stay comfortably under iOS's 50 MB NEPacketTunnelProvider ceiling
//! (target <= 35 MB peak RSS) while sharing one audited crypto & scoring path across
//! Android (Kotlin JNI) and iOS (Swift static library).

use serde::{Deserialize, Serialize};
use std::collections::HashMap;

uniffi::setup_scaffolding!();

#[derive(Debug, Clone, Serialize, Deserialize, uniffi::Record)]
pub struct CryptoPolicy {
    pub policy_version: u32,
    pub kem: Vec<String>,
    pub sig: Vec<String>,
    pub aead: Vec<String>,
    pub min_app_build: u32,
    pub not_after: String,
}

#[derive(Debug, Clone, uniffi::Record)]
pub struct FlowMeta {
    pub uid: u32,
    pub dst_domain: String,
    pub bytes_up: u64,
    pub bytes_down: u64,
    pub is_background: bool,
}

#[derive(Debug, Clone, uniffi::Record)]
pub struct PeaceInputs {
    pub is_ios_consumer: bool,
    pub network: f64,
    pub app_trust: f64,
    pub identity: f64,
    pub quantum_readiness: f64,
}

const COMPILED_KEMS: &[&str] = &["X25519MLKEM768", "X25519"];
const COMPILED_SIGS: &[&str] = &["Ed25519+ML-DSA-65", "Ed25519"];
const COMPILED_AEADS: &[&str] = &["ChaCha20-Poly1305", "AES-256-GCM"];

/// Validates anti-downgrade monotonicity, minimum build, and compiled-in algorithm registry.
/// Signature verification (Ed25519 + ML-DSA-65) runs immediately prior to applying any policy.
#[uniffi::export]
pub fn validate_policy_constraints(
    policy: &CryptoPolicy,
    installed_version: u32,
    current_app_build: u32,
) -> Result<(), String> {
    if policy.policy_version < installed_version {
        return Err(format!(
            "anti-downgrade rejected version {} (< installed {})",
            policy.policy_version, installed_version
        ));
    }
    if current_app_build < policy.min_app_build {
        return Err(format!(
            "app build {} below min_app_build {}",
            current_app_build, policy.min_app_build
        ));
    }
    if policy.kem.is_empty() || !policy.kem.iter().all(|k| COMPILED_KEMS.contains(&k.as_str())) {
        return Err("policy contains uncompiled KEM suite".to_string());
    }
    if policy.sig.is_empty() || !policy.sig.iter().all(|s| COMPILED_SIGS.contains(&s.as_str())) {
        return Err("policy contains uncompiled signature suite".to_string());
    }
    if policy.aead.is_empty() || !policy.aead.iter().all(|a| COMPILED_AEADS.contains(&a.as_str())) {
        return Err("policy contains uncompiled AEAD suite".to_string());
    }
    Ok(())
}

/// Computes the four-pillar Peace Score (renormalising weights on consumer iOS).
#[uniffi::export]
pub fn compute_peace_score(inputs: PeaceInputs) -> u8 {
    let raw = if inputs.is_ios_consumer {
        inputs.network * 0.50 + inputs.identity * 0.286 + inputs.quantum_readiness * 0.214
    } else {
        inputs.network * 0.35
            + inputs.app_trust * 0.30
            + inputs.identity * 0.20
            + inputs.quantum_readiness * 0.15
    };
    raw.round().clamp(0.0, 100.0) as u8
}

/// Compact in-memory hourly UID rollup table (metadata only, zero payload storage).
#[derive(Default)]
pub struct UidRollupTable {
    by_uid: HashMap<u32, (u64, u64)>,
}

impl UidRollupTable {
    pub fn record(&mut self, flow: &FlowMeta) {
        let entry = self.by_uid.entry(flow.uid).or_insert((0, 0));
        entry.0 = entry.0.saturating_add(flow.bytes_up);
        entry.1 = entry.1.saturating_add(flow.bytes_down);
    }

    pub fn totals_for_uid(&self, uid: u32) -> (u64, u64) {
        *self.by_uid.get(&uid).unwrap_or(&(0, 0))
    }
}
