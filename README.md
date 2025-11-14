# Hiring Cost Calculator

A WordPress plugin that provides a customizable calculator to compare hiring costs between Philippines, US, and Australia, helping businesses visualize savings from offshore hiring.

## Features

- Custom post type for managing job roles with associated costs
- Interactive calculator to build and compare team costs
- Real-time savings calculations (monthly and percentage)
- Currency switcher (USD/AUD)
- Responsive design with mobile-friendly interface
- Shortcode integration for easy placement on pages/posts

## Requirements

- WordPress 5.0 or higher
- PHP 7.2 or higher

## Installation

1. Download the plugin files
2. Upload the entire `hiring-cost-calculator` folder to the `/wp-content/plugins/` directory
3. Activate the plugin through the 'Plugins' menu in WordPress
4. (Optional) Create job roles via the 'Job Roles' admin menu

## Usage

### Adding Job Roles

1. Navigate to **Job Roles > Add New** in your WordPress admin
2. Enter the job title
3. Input monthly costs for PH, US, and AU (in USD)
4. Add an optional description using the editor
5. Publish the job role

### Displaying the Calculator

Use the shortcode `[hiring_calculator]` in any page or post content to display the calculator.

## How It Works

- Users can search and select job roles from the predefined list
- Add multiple staff by incrementing quantity
- Instantly see cost comparisons and savings
- Switch between USD and AUD currencies
- Calculates both individual role and total team savings

## Development

This plugin includes:
- PHP backend with custom post types and meta fields
- JavaScript for dynamic calculations and UI interactions
- CSS for styling the calculator interface

## Changelog

### Version 1.12
- Latest updates and improvements

## Author

Jorsen Mejia

## License

This plugin is proprietary software. Please refer to the license terms included with the plugin.
