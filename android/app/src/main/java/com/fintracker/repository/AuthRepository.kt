package com.fintracker.repository

import com.fintracker.api.ExpenseTrackerApi
import com.fintracker.model.TokenResponse
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val api: ExpenseTrackerApi
) {
    private val _token = MutableStateFlow<String?>(null)
    val token: StateFlow<String?> = _token

    suspend fun login(email: String, password: String): Boolean {
        try {
            val response = api.login(email, password)
            if (response.isSuccessful && response.body() != null) {
                _token.value = response.body()?.accessToken
                return true
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return false
    }

    fun logout() {
        _token.value = null
    }

    fun getAuthHeader(): String? {
        return _token.value?.let { "Bearer $it" }
    }
}
