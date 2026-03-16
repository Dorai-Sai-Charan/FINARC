package com.fintracker.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintracker.model.Account
import com.fintracker.model.Transaction
import com.fintracker.repository.AuthRepository
import com.fintracker.api.ExpenseTrackerApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class MainViewModel @Inject constructor(
    private val authRepository: AuthRepository,
    private val api: ExpenseTrackerApi
) : ViewModel() {

    private val _accounts = MutableStateFlow<List<Account>>(emptyList())
    val accounts = _accounts.asStateFlow()

    private val _transactions = MutableStateFlow<List<Transaction>>(emptyList())
    val transactions = _transactions.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading = _isLoading.asStateFlow()

    fun fetchDashboardData() {
        viewModelScope.launch {
            _isLoading.value = true
            val token = authRepository.getAuthHeader() ?: return@launch
            try {
                val accRes = api.getAccounts(token)
                val transRes = api.getTransactions(token)
                
                if (accRes.isSuccessful) _accounts.value = accRes.body() ?: emptyList()
                if (transRes.isSuccessful) _transactions.value = transRes.body() ?: emptyList()
            } catch (e: Exception) {
                e.printStackTrace()
            } finally {
                _isLoading.value = false
            }
        }
    }
}
