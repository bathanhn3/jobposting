=== Job JSON Importer ===
Contributors: jobboard
Requires at least: 6.0
Tested up to: 6.9
Requires PHP: 8.0
Stable tag: 1.0.0
License: GPLv2 or later

Imports JSON job data into the Jobs custom post type and maps values into the current ACF Jobs Details fields.

== Usage ==

1. Upload and activate the plugin ZIP in WordPress.
2. Go to Jobs -> Import JSON.
3. Upload a JSON file containing either:
   - an array of job objects
   - or an object with a jobs array
4. Keep "Update existing jobs when the slug already exists" checked if you want repeat imports to update records instead of creating duplicates.

== Supported fields ==

- post_title
- post_name
- post_content
- post_excerpt
- post_status
- company_name
- company_logo
- location
- job_type
- salary_range
- experience_level
- application_url
- deadline
- is_featured

== Notes ==

job_type must use one of:
full_time, part_time, remote, hybrid, internship, freelance

experience_level must use one of:
intern, junior, middle, senior, manager

deadline can use d/m/Y, Y-m-d, or Ymd. The plugin stores it in ACF's internal Ymd format.
