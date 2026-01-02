use anchor_lang::prelude::*;

mod collection;
mod errors;
mod nft;
mod token;

use errors::*;

declare_id!("CollectoProgram11111111111111111111111111111");

#[program]
pub mod collecto_solana {
    use super::*;

    /// Creates a new NFT Collection using Metaplex standards.
    /// This instruction creates a Metadata account that will act as the collection.
    pub fn create_collection(
        ctx: Context<collection::CreateCollection>,
        name: String,
        symbol: String,
        uri: String,
    ) -> Result<()> {
        collection::create_collection(ctx, name, symbol, uri)
    }

    /// Mints a new NFT and verifies it as part of a collection.
    pub fn mint_nft(
        ctx: Context<nft::MintNft>,
        name: String,
        symbol: String,
        uri: String,
    ) -> Result<()> {
        nft::mint_nft(ctx, name, symbol, uri)
    }

    /// Creates a new SPL Token mint, which can represent an RWA.
    pub fn create_rwa_token(
        ctx: Context<token::CreateRwaToken>,
        name: String,
        symbol: String,
        decimals: u8,
        initial_supply: u64,
    ) -> Result<()> {
        token::create_rwa_token(ctx, name, symbol, decimals, initial_supply)
    }
}
