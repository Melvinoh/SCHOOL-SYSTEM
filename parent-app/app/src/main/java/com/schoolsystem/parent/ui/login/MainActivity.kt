package com.schoolsystem.parent.ui.login

import android.content.Context
import android.os.Bundle
import android.view.View
import android.view.inputmethod.InputMethodManager
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.ViewModelProvider
import com.bumptech.glide.Glide
import com.schoolsystem.parent.R
import com.schoolsystem.parent.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var viewModel: LoginViewModel

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        viewModel = ViewModelProvider(this)[LoginViewModel::class.java]

        Glide.with(this)
            .load("https://images.unsplash.com/photo-1562774053-701939374585?w=1200")
            .centerCrop()
            .placeholder(R.color.school_navy)
            .error(R.color.school_navy)
            .into(binding.schoolImage)

        binding.loginButton.setOnClickListener {
            val code = binding.parentCode.text?.toString()?.trim().orEmpty()

            val keyboard =
                getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager

            keyboard.hideSoftInputFromWindow(
                binding.parentCode.windowToken,
                0
            )

            viewModel.submitCode(code)
        }

        viewModel.message.observe(this) { message ->
            binding.messageText.text = message
            binding.messageText.visibility =
                if (message.isNullOrBlank()) View.GONE else View.VISIBLE
        }

        viewModel.loading.observe(this) { isLoading ->
            binding.loginButton.isEnabled = !isLoading
            binding.loginButton.text =
                if (isLoading) "Verifying..." else "Login"
        }

        viewModel.loginToken.observe(this) { token ->
            if (!token.isNullOrBlank()) {
                getSharedPreferences(
                    "parent_session",
                    MODE_PRIVATE
                ).edit()
                    .putString("parent_token", token)
                    .apply()

                Toast.makeText(
                    this,
                    "Welcome to PCEA Academy!",
                    Toast.LENGTH_LONG
                ).show()

                // The authenticated parent token is now saved.
                // The parent dashboard will use this token.
            }
        }

        binding.parentCode.setOnFocusChangeListener { _, hasFocus ->
            if (hasFocus) {
                binding.messageText.visibility = View.GONE
            }
        }
    }
}
