package com.schoolsystem.parent.ui.login

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel

class LoginViewModel : ViewModel() {
    private val _message = MutableLiveData<String>()
    val message: LiveData<String> = _message

    fun submitCode(code: String) {
        _message.value = when {
            code.isBlank() -> "Please enter your parent access code."
            !code.matches(Regex("^[0-9]{4}$")) ->
                "Your access code must contain exactly 4 digits."
            else ->
                "Your code is ready. Server verification will be connected next."
        }
    }
}
