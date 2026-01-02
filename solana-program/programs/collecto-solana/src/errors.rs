use anchor_lang::prelude::*;

#[error_code]
pub enum CollectoError {
    #[msg("Invalid collection provided")]
    InvalidCollection,
    
    #[msg("Invalid token metadata")]
    InvalidMetadata,
    
    #[msg("Unauthorized access")]
    Unauthorized,
    
    #[msg("Invalid supply amount")]
    InvalidSupply,
    
    #[msg("Collection verification failed")]
    VerificationFailed,
}
