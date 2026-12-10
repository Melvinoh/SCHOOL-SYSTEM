package com.schoolsystem.parent.ui.login

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

class LoginViewModel : ViewModel() {

    private val _message = MutableLiveData<String>()
    val message: LiveData<String> = _message

    private val _loading = MutableLiveData<Boolean>(false)
    val loading: LiveData<Boolean> = _loading

    private val _loginToken = MutableLiveData<String>()
    val loginToken: LiveData<String> = _loginToken

    // Backend running on the same Android phone.
    private val baseUrl = "http://127.0.0.1:5000"

    fun submitCode(code: String) {
        if (!code.matches(Regex("^[0-9]{4}$"))) {
            _message.value = "Enter your valid 4-digit parent code."
            return
        }

        if (_loading.value == true) return

        viewModelScope.launch {
            _loading.value = true
            _message.value = "Verifying your parent code..."

            try {
                val result = withContext(Dispatchers.IO) {
                    val connection = URL(
                        "$baseUrl/api/parent/auth/login"
                    ).openConnection() as HttpURLConnection

                    try {
                        connection.requestMethod = "POST"
                        connection.connectTimeout = 15000
                        connection.readTimeout = 15000
                        connection.doOutput = true
                        connection.setRequestProperty(
                            "Content-Type",
                            "application/json"
                        )
                        connection.setRequestProperty(
                            "Accept",
                            "application/json"
                        )

                        val body = JSONObject()
                            .put("parentCode", code)
                            .toString()

                        connection.outputStream.use {
                            it.write(body.toByteArray(Charsets.UTF_8))
                        }

                        val status = connection.responseCode

                        val stream = if (status in 200..299) {
                            connection.inputStream
                        } else {
                            connection.errorStream
                        }

                        val response = stream?.bufferedReader()?.use {
                            it.readText()
                        } ?: "{}"

                        JSONObject(response)
                    } finally {
                        connection.disconnect()
                    }
                }

                if (result.optBoolean("success")) {
                    val data = result.optJSONObject("data")
                    val token = data?.optString("token").orEmpty()

                    if (token.isBlank() || token == "null") {
                        _message.value =
                            "The server did not return a login token."
                    } else {
                        _loginToken.value = token
                        _message.value = "Login successful."
                    }
                } else {
                    _message.value = result.optString(
                        "message",
                        "Invalid parent code."
                    )
                }

            } catch (error: Exception) {
                _message.value =
                    "Unable to connect to the school server. Check that the server is running."
            } finally {
                _loading.value = false
            }
        }
    }
}
