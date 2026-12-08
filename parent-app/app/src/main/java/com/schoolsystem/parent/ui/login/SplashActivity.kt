package com.schoolsystem.parent.ui.login

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.ImageView
import androidx.appcompat.app.AppCompatActivity
import com.bumptech.glide.Glide
import com.schoolsystem.parent.R

class SplashActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)

        val schoolImage = findViewById<ImageView>(R.id.splashSchoolImage)
        val logo = findViewById<View>(R.id.splashLogo)
        val schoolName = findViewById<View>(R.id.splashSchoolName)
        val tagline = findViewById<View>(R.id.splashTagline)
        val loadingText = findViewById<View>(R.id.splashLoadingText)

        Glide.with(this)
            .load("https://images.unsplash.com/photo-1562774053-701939374585?w=1200")
            .centerCrop()
            .placeholder(R.color.school_navy)
            .error(R.color.school_navy)
            .into(schoolImage)

        logo.alpha = 0f
        logo.scaleX = 0.65f
        logo.scaleY = 0.65f
        logo.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(650).start()

        schoolName.animate().alpha(1f).setStartDelay(300).setDuration(550).start()
        tagline.animate().alpha(1f).setStartDelay(550).setDuration(500).start()
        loadingText.animate().alpha(1f).setStartDelay(850).setDuration(450).start()

        window.decorView.postDelayed({
            if (!isFinishing) {
                startActivity(Intent(this, MainActivity::class.java))
                overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
                finish()
            }
        }, 1900)
    }
}
