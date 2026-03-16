package com.fintracker.api

import com.fintracker.model.LoginRequest
import com.fintracker.model.TokenResponse
import com.fintracker.model.Account
import com.fintracker.model.Transaction
import retrofit2.Response
import retrofit2.http.*

interface ExpenseTrackerApi {
    @POST("auth/login")
    @FormUrlEncoded
    suspend fun login(
        @Field("username") email: String,
        @Field("password") password: String
    ): Response<TokenResponse>

    @POST("auth/register")
    suspend fun register(@Body data: Map<String, String>): Response<Unit>

    @GET("accounts")
    suspend fun getAccounts(@Header("Authorization") token: String): Response<List<Account>>

    @GET("transactions")
    suspend fun getTransactions(@Header("Authorization") token: String): Response<List<Transaction>>

    @POST("transactions")
    suspend fun createTransaction(
        @Header("Authorization") token: String,
        @Body transaction: Transaction
    ): Response<Transaction>
}
