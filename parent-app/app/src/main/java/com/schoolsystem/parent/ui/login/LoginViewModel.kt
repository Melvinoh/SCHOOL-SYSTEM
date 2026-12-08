package com.schoolsystem.parent.ui.login

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel

class LoginViewModel : ViewModel() {

    private val _message = MutableLiveData<String>()
    val message: LiveData<String> = _message

    fun login(code: String) {
        if (code.isBlank()) {
            _message.value = "Please enter your access code."
            return
        }

        if (!code.matches(Regex("^[0-9]{4}$"))) {
            _message.value = "Your access code must contain 4 digits."
            return
        }

        // The real server verification will be connected next.
        _message.value = "Your code is ready for verification."
    }
}
