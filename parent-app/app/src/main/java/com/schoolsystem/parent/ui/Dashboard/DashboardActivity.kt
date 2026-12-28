
package com.schoolsystem.parent.ui.dashboard


import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.google.android.material.card.MaterialCardView
import com.schoolsystem.parent.R
import com.schoolsystem.parent.ui.login.MainActivity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

class DashboardActivity : AppCompatActivity() {

    private lateinit var welcomeText: TextView
    private lateinit var childCountText: TextView
    private lateinit var loadingProgress: ProgressBar
    private lateinit var statusText: TextView
    private lateinit var childrenContainer: LinearLayout
    private lateinit var announcementsContainer: LinearLayout

    private val baseUrl = "http://127.0.0.1:5000"

    private val preferences by lazy {
        getSharedPreferences("parent_session", MODE_PRIVATE)
    }

    private val navy = Color.parseColor("#142B49")
    private val blue = Color.parseColor("#1769E0")
    private val muted = Color.parseColor("#718096")
    private val pageWhite = Color.WHITE

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_dashboard)

        welcomeText = findViewById(R.id.welcomeText)
        childCountText = findViewById(R.id.childCountText)
        loadingProgress = findViewById(R.id.loadingProgress)
        statusText = findViewById(R.id.statusText)
        childrenContainer = findViewById(R.id.childrenContainer)
        announcementsContainer = findViewById(R.id.announcementsContainer)

        findViewById<Button>(R.id.refreshButton).setOnClickListener {
            loadDashboard()
        }

        findViewById<Button>(R.id.logoutButton).setOnClickListener {
            logout()
        }

        if (getToken().isBlank()) {
            openLogin()
            return
        }

        loadDashboard()
    }

    private fun getToken(): String {
        return preferences.getString("parent_token", "").orEmpty()
    }

    private fun loadDashboard() {
        loadingProgress.visibility = View.VISIBLE
        statusText.visibility = View.VISIBLE
        statusText.text = "Loading your school information..."

        childrenContainer.removeAllViews()
        announcementsContainer.removeAllViews()

        lifecycleScope.launch {
            try {
                val profile = withContext(Dispatchers.IO) {
                    apiGet("/api/parent/profile")
                }

                if (!profile.optBoolean("success")) {
                    throw Exception(
                        profile.optString(
                            "message",
                            "Unable to load your parent profile."
                        )
                    )
                }

                val data = profile.optJSONObject("data")
                    ?: throw Exception("The server returned an invalid profile.")

                val parent = data.optJSONObject("parent")
                    ?: JSONObject()

                val children = data.optJSONArray("children")
                    ?: JSONArray()

                val firstName = parent.optString("firstName", "").trim()
                val secondName = parent.optString("secondName", "").trim()
                val fullName = listOf(firstName, secondName)
                    .filter { it.isNotBlank() }
                    .joinToString(" ")

                welcomeText.text = if (fullName.isNotBlank()) {
                    "Welcome, $firstName"
                } else {
                    "Welcome, Parent"
                }

                childCountText.text = when (children.length()) {
                    1 -> "1 child linked to your account"
                    else -> "${children.length()} children linked to your account"
                }

                renderChildren(children)

                val announcements = withContext(Dispatchers.IO) {
                    apiGet("/api/parent/announcements")
                }

                if (announcements.optBoolean("success")) {
                    renderAnnouncements(
                        announcements.optJSONArray("data") ?: JSONArray()
                    )
                }

                statusText.visibility = View.GONE

            } catch (error: Exception) {
                statusText.visibility = View.VISIBLE
                statusText.text = error.message
                    ?: "Unable to load your information."

                Toast.makeText(
                    this@DashboardActivity,
                    "Could not refresh school information.",
                    Toast.LENGTH_SHORT
                ).show()

            } finally {
                loadingProgress.visibility = View.GONE
            }
        }
    }

    private fun apiGet(path: String): JSONObject {
        val connection = URL("$baseUrl$path")
            .openConnection() as HttpURLConnection

        try {
            connection.requestMethod = "GET"
            connection.connectTimeout = 15000
            connection.readTimeout = 15000

            connection.setRequestProperty(
                "Authorization",
                "Bearer ${getToken()}"
            )

            connection.setRequestProperty(
                "Accept",
                "application/json"
            )

            val status = connection.responseCode

            val stream = if (status in 200..299) {
                connection.inputStream
            } else {
                connection.errorStream
            }

            val response = stream?.bufferedReader()?.use {
                it.readText()
            } ?: "{}"

            val json = JSONObject(response)

            if (status == 401) {
                throw Exception("Your session has expired. Please log in again.")
            }

            if (status !in 200..299) {
                throw Exception(
                    json.optString(
                        "message",
                        "The server could not complete your request."
                    )
                )
            }

            return json

        } finally {
            connection.disconnect()
        }
    }

    private fun renderChildren(children: JSONArray) {
        childrenContainer.removeAllViews()

        if (children.length() == 0) {
            val empty = TextView(this).apply {
                text = "No students are currently linked to your account. Please contact the school office."
                textSize = 14f
                setTextColor(muted)
                setPadding(dp(16), dp(18), dp(16), dp(18))
            }

            childrenContainer.addView(empty)
            return
        }

        for (index in 0 until children.length()) {
            val child = children.optJSONObject(index) ?: continue

            val firstName = child.optString("first_name", "")
            val secondName = child.optString("second_name", "")
            val fullName = "$firstName $secondName".trim()

            val admissionNumber = child.optString(
                "admission_number",
                "Not available"
            )

            val className = child.optString(
                "class_name",
                "Class not assigned"
            ).takeUnless {
                it.isBlank() || it == "null"
            } ?: "Class not assigned"

            val card = MaterialCardView(this).apply {
                radius = dp(16).toFloat()
                cardElevation = 0f
                setCardBackgroundColor(pageWhite)
                strokeWidth = dp(1)
                setStrokeColor(Color.parseColor("#E5EAF2"))

                val params = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                )

                params.bottomMargin = dp(12)
                layoutParams = params
            }

            val content = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dp(18), dp(18), dp(18), dp(18))
            }

            val name = TextView(this).apply {
                text = fullName.ifBlank { "Student" }
                textSize = 18f
                setTextColor(navy)
                setTypeface(null, android.graphics.Typeface.BOLD)
            }

            val classText = TextView(this).apply {
                text = className
                textSize = 14f
                setTextColor(blue)
                setPadding(0, dp(8), 0, dp(4))
            }

            val admissionText = TextView(this).apply {
                text = "Admission number: $admissionNumber"
                textSize = 12f
                setTextColor(muted)
            }

            content.addView(name)
            content.addView(classText)
            content.addView(admissionText)

            card.addView(content)
            childrenContainer.addView(card)
        }
    }

    private fun renderAnnouncements(items: JSONArray) {
        announcementsContainer.removeAllViews()

        if (items.length() == 0) {
            val empty = TextView(this).apply {
                text = "There are no new announcements."
                textSize = 14f
                setTextColor(muted)
                setPadding(0, dp(8), 0, dp(8))
            }

            announcementsContainer.addView(empty)
            return
        }

        for (index in 0 until minOf(items.length(), 5)) {
            val item = items.optJSONObject(index) ?: continue

            val card = MaterialCardView(this).apply {
                radius = dp(14).toFloat()
                cardElevation = 0f
                setCardBackgroundColor(pageWhite)
                strokeWidth = dp(1)
                setStrokeColor(Color.parseColor("#E5EAF2"))

                val params = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                )

                params.bottomMargin = dp(10)
                layoutParams = params
            }

            val content = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dp(16), dp(14), dp(16), dp(14))
            }

            val title = TextView(this).apply {
                text = item.optString("title", "School announcement")
                textSize = 15f
                setTextColor(navy)
                setTypeface(null, android.graphics.Typeface.BOLD)
            }

            val message = TextView(this).apply {
                text = item.optString("message", "")
                textSize = 13f
                setTextColor(muted)
                setPadding(0, dp(7), 0, 0)
            }

            content.addView(title)
            content.addView(message)
            card.addView(content)
            announcementsContainer.addView(card)
        }
    }

    private fun logout() {
        preferences.edit().clear().apply()
        openLogin()
    }

    private fun openLogin() {
        val intent = Intent(this, MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or
            Intent.FLAG_ACTIVITY_CLEAR_TASK
        startActivity(intent)
        finish()
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).toInt()
    }
}
