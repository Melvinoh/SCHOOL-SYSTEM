package com.schoolsystem.parent.ui.login

import android.os.Bundle
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.ViewModelProvider
import com.schoolsystem.parent.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private lateinit var viewModel: LoginViewModel

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        viewModel = ViewModelProvider(this)[LoginViewModel::class.java]

        binding.loginButton.setOnClickListener {
            val code = binding.codeInput.text?.toString()?.trim().orEmpty()
            viewModel.login(code)
        }

        viewModel.message.observe(this) { message ->
            binding.messageText.text = message
            binding.messageText.visibility = View.VISIBLE
        }
    }
}
