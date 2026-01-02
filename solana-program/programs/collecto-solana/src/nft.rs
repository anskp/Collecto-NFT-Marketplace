use anchor_lang::prelude::*;
use anchor_spl::{
    associated_token::AssociatedToken,
    metadata::{
        create_master_edition_v3, create_metadata_accounts_v3, set_and_verify_collection,
        mpl_token_metadata::types::{Collection, DataV2},
        CreateMasterEditionV3, CreateMetadataAccountsV3, Metadata, SetAndVerifyCollection,
    },
    token::{mint_to, Mint, MintTo, Token, TokenAccount},
};

use crate::CollectoError;

#[derive(Accounts)]
#[instruction(name: String, symbol: String, uri: String)]
pub struct MintNft<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    /// CHECK: NFT Metadata account, we create it.
    #[account(
        mut,
        seeds = [
            b"metadata",
            token_metadata_program.key().as_ref(),
            nft_mint.key().as_ref()
        ],
        bump,
        seeds::program = token_metadata_program.key()
    )]
    pub nft_metadata_account: UncheckedAccount<'info>,

    /// CHECK: NFT Master Edition account, we create it.
    #[account(
        mut,
        seeds = [
            b"metadata",
            token_metadata_program.key().as_ref(),
            nft_mint.key().as_ref(),
            b"edition"
        ],
        bump,
        seeds::program = token_metadata_program.key()
    )]
    pub nft_master_edition_account: UncheckedAccount<'info>,

    #[account(
        init,
        payer = payer,
        mint::decimals = 0,
        mint::authority = payer,
        mint::freeze_authority = payer,
    )]
    pub nft_mint: Account<'info, Mint>,

    #[account(
        init,
        payer = payer,
        associated_token::mint = nft_mint,
        associated_token::authority = payer,
    )]
    pub nft_token_account: Account<'info, TokenAccount>,

    // --- Collection Accounts ---
    /// CHECK: Collection Metadata account, must be already initialized.
    #[account(
        constraint = collection_metadata_account.owner == token_metadata_program.key() @ CollectoError::InvalidCollection
    )]
    pub collection_metadata_account: UncheckedAccount<'info>,

    /// CHECK: Collection Master Edition account, must be already initialized.
    pub collection_master_edition_account: UncheckedAccount<'info>,

    #[account(mut)]
    pub collection_mint: Account<'info, Mint>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub token_metadata_program: Program<'info, Metadata>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub rent: Sysvar<'info, Rent>,
}

pub fn mint_nft(
    ctx: Context<MintNft>,
    name: String,
    symbol: String,
    uri: String,
) -> Result<()> {
    // 1. Mint the NFT token to the payer's associated token account
    let cpi_ctx = CpiContext::new(
        ctx.accounts.token_program.to_account_info(),
        MintTo {
            mint: ctx.accounts.nft_mint.to_account_info(),
            to: ctx.accounts.nft_token_account.to_account_info(),
            authority: ctx.accounts.payer.to_account_info(),
        },
    );
    mint_to(cpi_ctx, 1)?;

    // 2. Create the NFT's metadata account
    create_metadata_accounts_v3(
        CpiContext::new(
            ctx.accounts.token_metadata_program.to_account_info(),
            CreateMetadataAccountsV3 {
                metadata: ctx.accounts.nft_metadata_account.to_account_info(),
                mint: ctx.accounts.nft_mint.to_account_info(),
                mint_authority: ctx.accounts.payer.to_account_info(),
                update_authority: ctx.accounts.payer.to_account_info(),
                payer: ctx.accounts.payer.to_account_info(),
                system_program: ctx.accounts.system_program.to_account_info(),
                rent: ctx.accounts.rent.to_account_info(),
            },
        ),
        DataV2 {
            name,
            symbol,
            uri,
            seller_fee_basis_points: 0,
            creators: None,
            collection: Some(Collection {
                verified: false, // We will verify in the next step
                key: ctx.accounts.collection_mint.key(),
            }),
            uses: None,
        },
        true,  // is_mutable
        true,  // update_authority_is_signer
        None,  // collection_details
    )?;

    // 3. Create the NFT's Master Edition
    create_master_edition_v3(
        CpiContext::new(
            ctx.accounts.token_metadata_program.to_account_info(),
            CreateMasterEditionV3 {
                edition: ctx.accounts.nft_master_edition_account.to_account_info(),
                mint: ctx.accounts.nft_mint.to_account_info(),
                update_authority: ctx.accounts.payer.to_account_info(),
                mint_authority: ctx.accounts.payer.to_account_info(),
                payer: ctx.accounts.payer.to_account_info(),
                metadata: ctx.accounts.nft_metadata_account.to_account_info(),
                token_program: ctx.accounts.token_program.to_account_info(),
                system_program: ctx.accounts.system_program.to_account_info(),
                rent: ctx.accounts.rent.to_account_info(),
            },
        ),
        None, // max_supply
    )?;

    // 4. Verify the NFT as part of the collection
    set_and_verify_collection(
        CpiContext::new(
            ctx.accounts.token_metadata_program.to_account_info(),
            SetAndVerifyCollection {
                metadata: ctx.accounts.nft_metadata_account.to_account_info(),
                collection_authority: ctx.accounts.payer.to_account_info(),
                payer: ctx.accounts.payer.to_account_info(),
                update_authority: ctx.accounts.payer.to_account_info(),
                collection_mint: ctx.accounts.collection_mint.to_account_info(),
                collection: ctx.accounts.collection_metadata_account.to_account_info(),
                collection_master_edition_account: ctx
                    .accounts
                    .collection_master_edition_account
                    .to_account_info(),
                collection_authority_record: None,
            },
        ),
    )?;

    Ok(())
}
