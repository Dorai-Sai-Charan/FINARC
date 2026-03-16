package com.fintracker.model

import com.google.gson.annotations.SerializedName

data class TokenResponse(
    @SerializedName("access_token") val accessToken: String,
    @SerializedName("token_type") val tokenType: String
)

data class Account(
    val id: String,
    val name: String,
    val balance: Double,
    @SerializedName("account_type") val accountType: String
)

data class Transaction(
    val id: String? = null,
    val amount: Double,
    val type: String,
    val description: String?,
    @SerializedName("category_id") val categoryId: String? = null,
    @SerializedName("sender_account_id") val senderAccountId: String? = null,
    @SerializedName("receiver_account_id") val receiverAccountId: String? = null,
    @SerializedName("created_at") val createdAt: String? = null
)
