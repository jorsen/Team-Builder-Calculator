<?php
/**
 * Plugin Name: Hiring Cost Calculator
 * Description: A calculator to compare hiring costs and savings with a custom post type.
 * Version: 1.12
 * Author: Jorsen Mejia
 */

if (!defined('ABSPATH')) {
    exit;
}

// // Enqueue Plugin Styles
// function enqueue_hiring_calculator_styles() {
//     wp_enqueue_style('hiring-calculator-style', plugin_dir_url(__FILE__) . 'style.css');
// }
// add_action('wp_enqueue_scripts', 'enqueue_hiring_calculator_styles');

function hiring_cost_calculator_enqueue_scripts() {
    // Enqueue the JavaScript file
    wp_enqueue_script(
        'hiring-cost-calculator-js', // Handle for the script
        plugin_dir_url( __FILE__ ) . 'js/hiring-cost-calculator.js', // Path to the script file
        array('jquery'), // Dependencies, jQuery is required
        null, // Version (optional)
        true // Load in the footer
    );

    // Optional: Enqueue the CSS file if you want to add a separate styles.css
    wp_enqueue_style(
        'hiring-cost-calculator-css', // Handle for the stylesheet
        plugin_dir_url( __FILE__ ) . 'style.css' // Path to the CSS file
    );
}
add_action( 'wp_enqueue_scripts', 'hiring_cost_calculator_enqueue_scripts' );


// Register Custom Post Type for Job Roles
function register_job_role_cpt() {
    $args = array(
        'public' => true,
        'label'  => 'Job Roles',
        'supports' => array('title', 'custom-fields')
    );
    register_post_type('job_role', $args);
}
add_action('init', 'register_job_role_cpt');

// Add Meta Fields for Job Roles
function add_job_role_meta_boxes() {
    add_meta_box('job_role_meta', 'Job Role Details', 'job_role_meta_callback', 'job_role', 'normal', 'high');
}
add_action('add_meta_boxes', 'add_job_role_meta_boxes');

function job_role_meta_callback($post) {
    // Get the saved values for the cost fields (monthly costs)
    $ph_cost = get_post_meta($post->ID, 'ph_cost', true);
    $us_cost = get_post_meta($post->ID, 'us_cost', true);
    $au_cost = get_post_meta($post->ID, 'au_cost', true);

    // Ensure monthly costs are rounded to two decimal places
    $ph_cost = round(floatval($ph_cost), 2);
    $us_cost = round(floatval($us_cost), 2);
    $au_cost = round(floatval($au_cost), 2);

    // Calculate and round the annual costs to two decimal places
    $ph_annual_cost = round($ph_cost * 12, 2);
    $us_annual_cost = round($us_cost * 12, 2);
    $au_annual_cost = round($au_cost * 12, 2);

    ?>

    <label for="ph_annual_cost">PH (USD) Annual Cost:</label>
    <span id="ph_annual_cost"><?php echo esc_html(number_format($ph_annual_cost, 2)); ?></span><br><br>

    <label for="us_annual_cost">US (USD) Annual Cost:</label>
    <span id="us_annual_cost"><?php echo esc_html(number_format($us_annual_cost, 2)); ?></span><br><br>

    <label for="au_annual_cost">AU (USD) Annual Cost:</label>
    <span id="au_annual_cost"><?php echo esc_html(number_format($au_annual_cost, 2)); ?></span><br><br>

    <label for="ph_cost">PH (USD) Monthly Cost:</label>
    <input type="number" id="ph_cost" name="ph_cost" value="<?php echo esc_attr(number_format($ph_cost, 2, '.', '')); ?>" min="0" step="0.01" required /><br><br>
    
    <label for="us_cost">US (USD) Monthly Cost:</label>
    <input type="number" id="us_cost" name="us_cost" value="<?php echo esc_attr(number_format($us_cost, 2, '.', '')); ?>" min="0" step="0.01" required /><br><br>

    <label for="au_cost">AU (USD) Monthly Cost:</label>
    <input type="number" id="au_cost" name="au_cost" value="<?php echo esc_attr(number_format($au_cost, 2, '.', '')); ?>" min="0" step="0.01" required /><br><br>

    <!-- Content Editor for Description -->
    <label for="description">Job Role Description:</label>
    <?php
    wp_editor(get_post_field('post_content', $post->ID), 'description', array('textarea_name' => 'description'));
}




// Save the Meta Fields
function save_job_role_meta($post_id) {
    // Avoid autosave issue
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return $post_id;

    // Ensure that we only save changes made by the user, not on every autosave or WordPress internal operations
    if (isset($_POST['post_type']) && $_POST['post_type'] == 'post' && !current_user_can('edit_post', $post_id)) {
        return $post_id;
    }

    // Save PH, US, AU Costs as monthly prices
    if (isset($_POST['ph_cost']) && is_numeric($_POST['ph_cost'])) {
    update_post_meta($post_id, 'ph_cost', floatval($_POST['ph_cost'])); // Save monthly cost directly
	}
	if (isset($_POST['us_cost']) && is_numeric($_POST['us_cost'])) {
		update_post_meta($post_id, 'us_cost', floatval($_POST['us_cost'])); // Save monthly cost directly
	}
	if (isset($_POST['au_cost']) && is_numeric($_POST['au_cost'])) {
		update_post_meta($post_id, 'au_cost', floatval($_POST['au_cost'])); // Save monthly cost directly
	}

    // Handle description separately (check if it's different from the existing content)
    if (isset($_POST['description']) && $_POST['description'] !== get_post_field('post_content', $post_id)) {
        $post_content = wp_kses_post($_POST['description']); // Sanitize the description for safe HTML
        $post_data = array(
            'ID' => $post_id,
            'post_content' => $post_content
        );
        wp_update_post($post_data); // Update post content
    }

    return $post_id;
}

// Hook into the 'save_post' action
add_action('save_post', 'save_job_role_meta');






// Shortcode to Display the Hiring Cost Calculator
function hiring_cost_calculator_shortcode() {
    ob_start();  // Start output buffering
    ?>
    <section class="hiring-cost-calculator">
	<div class="hiring-costs-btns">
		<button id="add-team-member-btn" class="fl-button" onclick="openAddTeamMemberModal()">Add Team Member</button>
		<select id="currency-switcher" onchange="updateCurrency(this)">
			<option value="us" selected="selected" >USD</option>
			<option value="au" >AUD</option>
		</select>
	</div>
    


    <div id="hiring-calculator">
        <!-- Add Team Member Button -->
        
        
        <div id="empty-placeholder">
            <img class="placeholder-img" src="/wp-content/uploads/2024/12/IMG_0188-1-1.webp" alt="No team members added yet">
            <h2 class="placeholder-text">Build your offshore team with ESystems</h2>
            <button id="add-team-member-btn" class="fl-button" onclick="openAddTeamMemberModal()">Get Started</button>
        </div>
        
		<div class="table-wrapper">
			<!-- Job Roles Table (Initially Empty) -->
			<table id="job-roles-table" border="1" style="display: none;">
				<thead>
					<tr>
						<th>Role</th>
						<th>Staff Required</th>
						<th class="ph-cost-header">PH (USD)</th>
						<th class="usd-column">US (USD)</th>
						<th class="usd-column">Savings (US)</th>
						<th class="usd-column">% Savings (US)</th>
						<th class="aud-column">AU (AUD)</th>
						<th class="aud-column">Savings (AU)</th>
						<th class="aud-column">% Savings (AU)</th>
						<th></th>
					</tr>
				</thead>
				<tbody id="job-roles-list"></tbody>
			</table>
		</div>



        <!-- Total Savings -->
        <div id="total-savings">
            <p hidden>US Savings: <span id="us-savings"><span class="currency">US$</span> 0.00</span></p>
            <p hidden>AU Savings: <span id="au-savings">₱0.00</span></p>
            <div class="total-value-wrapper">
				<div class="total-value">
				<p>Monthly cost of hiring yourself <span id="total-us-cost"><span class="currency">US$</span> 0.00</span></p>
				</div>

				<div class="total-value with-border-solid">
				<p>MONTHLY SAVINGS with E Systems: <span id="ph-savings"><span class="currency">US$</span> 0.00</span></p>
				</div>

				<div class="total-value">
				<p><b>You could be saving:</b> <span id="total-savings-percent"><span class="currency">US$</span> 0%</span></p>
				</div>
			</div>
            <div class="estimated">
            <strong>Estimated Monthly Cost:</strong> <span id="estimated-monthly-cost"><span class="currency">US$</span> 0.00</span></div>
            
            <button onclick="toggleRequestReport('open')">
                Get more information 
                <i class="fa fa-comment" aria-hidden="true"></i>
            </button>
            
            <!-- Popup Modal -->
            <div id="popupModal" class="popup">
                <div class="popup-content">
                    <span class="close-btn" onclick="toggleRequestReport('close')">&times;</span>
                    <h3>Find out more</h3>
                    <p>If you're interested in learning how outsourcing can benefit your business or want to meet potential candidates, share your contact details, and we'll reach out within 24 hours.</p>
                    [gravityform id="5" title="false"]
                </div>
            </div>
        </div>

        <!-- Modal for Adding Team Member -->
        <div id="add-team-member-modal" style="display: none;">
            <div id="modal-content">
                <h3>Add Team Member</h3>
                <input type="text" id="role-search" placeholder="Search Staff..." onkeyup="filterRoles(event)">
                <ul id="roles-list">
                    <?php
                    $roles = get_posts(array(
						'post_type' => 'job_role',
						'numberposts' => -1,
						'orderby' => 'title', // Sort by title
                		'order'   => 'ASC'    // Ascending order
					));
                    foreach ($roles as $role) {
                        $role_description = get_the_content(null, false, $role->ID);  // Get the content/description of the role
                        $role_description = !empty($role_description) ? esc_html($role_description) : 'No description available';  // Default message if no description
                        echo '<li data-role-id="' . $role->ID . '" data-ph-cost="' . get_post_meta($role->ID, 'ph_cost', true) . '" data-us-cost="' . get_post_meta($role->ID, 'us_cost', true) . '" data-au-cost="' . get_post_meta($role->ID, 'au_cost', true) . '">';
                        echo '<strong>' . $role->post_title . '</strong>';  // Title of the role
                        echo '<p>' . $role_description . '</p>';  // Display the description in the modal
                        echo '</li>';
                    }
                    ?>
                </ul>
                <div class="close-div"><button onclick="closeAddTeamMemberModal()" class="close-btn">&times;</button></div>
            </div>
        </div>
    </div>
</section>

    <?php
    return ob_get_clean();  // Return the output
}

// Register the shortcode
add_shortcode('hiring_calculator', 'hiring_cost_calculator_shortcode');
?>
