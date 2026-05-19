<?php
/**
 * Plugin Name: Job JSON Importer
 * Description: Imports JSON job data into the Jobs custom post type and ACF fields.
 * Version: 1.0.0
 * Author: Job Board
 * License: GPL-2.0-or-later
 */

if (!defined('ABSPATH')) {
    exit;
}

final class Job_JSON_Importer
{
    private const NONCE_ACTION = 'job_json_importer_import';
    private const NONCE_NAME = 'job_json_importer_nonce';

    private const ACF_FIELD_KEYS = [
        'company_name' => 'field_6a06a5dbafa42',
        'company_logo' => 'field_6a06a634afa43',
        'location' => 'field_6a06a649afa44',
        'job_type' => 'field_6a06a66eafa45',
        'salary_range' => 'field_6a06a68cafa46',
        'experience_level' => 'field_6a06a696afa47',
        'application_url' => 'field_6a06a6a8afa48',
        'deadline' => 'field_6a06a6b4afa49',
        'is_featured' => 'field_6a06a6d0afa4a',
    ];

    private const JOB_TYPES = [
        'full_time',
        'part_time',
        'remote',
        'hybrid',
        'internship',
        'freelance',
    ];

    private const EXPERIENCE_LEVELS = [
        'intern',
        'junior',
        'middle',
        'senior',
        'manager',
    ];

    public static function boot(): void
    {
        add_action('admin_menu', [__CLASS__, 'register_menu']);
    }

    public static function register_menu(): void
    {
        add_submenu_page(
            'edit.php?post_type=jobs',
            'Import Jobs JSON',
            'Import JSON',
            'edit_posts',
            'job-json-importer',
            [__CLASS__, 'render_page']
        );
    }

    public static function render_page(): void
    {
        if (!current_user_can('edit_posts')) {
            wp_die(esc_html__('You do not have permission to import jobs.', 'job-json-importer'));
        }

        $result = null;

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $result = self::handle_import();
        }

        ?>
        <div class="wrap">
            <h1>Import Jobs JSON</h1>

            <?php if ($result) : ?>
                <div class="<?php echo esc_attr($result['type']); ?> notice is-dismissible">
                    <p><?php echo esc_html($result['message']); ?></p>
                    <?php if (!empty($result['details'])) : ?>
                        <ul style="list-style: disc; padding-left: 20px;">
                            <?php foreach ($result['details'] as $detail) : ?>
                                <li><?php echo esc_html($detail); ?></li>
                            <?php endforeach; ?>
                        </ul>
                    <?php endif; ?>
                </div>
            <?php endif; ?>

            <div class="card" style="max-width: 900px;">
                <h2>Upload JSON file</h2>
                <p>
                    This imports records into the <code>jobs</code> post type and maps values into
                    the current ACF fields from the <code>Jobs Details</code> field group.
                </p>

                <form method="post" enctype="multipart/form-data">
                    <?php wp_nonce_field(self::NONCE_ACTION, self::NONCE_NAME); ?>

                    <table class="form-table" role="presentation">
                        <tbody>
                            <tr>
                                <th scope="row">
                                    <label for="jobs_json_file">JSON file</label>
                                </th>
                                <td>
                                    <input
                                        id="jobs_json_file"
                                        name="jobs_json_file"
                                        type="file"
                                        accept="application/json,.json"
                                        required
                                    />
                                    <p class="description">
                                        Accepted root formats: an array of jobs, or an object with a <code>jobs</code> array.
                                    </p>
                                </td>
                            </tr>
                            <tr>
                                <th scope="row">Duplicate handling</th>
                                <td>
                                    <label>
                                        <input name="update_existing" type="checkbox" value="1" checked />
                                        Update existing jobs when the slug already exists
                                    </label>
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <?php submit_button('Import Jobs'); ?>
                </form>
            </div>

            <div class="card" style="max-width: 900px;">
                <h2>Expected JSON shape</h2>
                <pre style="white-space: pre-wrap; background: #f6f7f7; padding: 12px;">[
  {
    "post_title": "Frontend Developer",
    "post_name": "frontend-developer",
    "post_content": "Job description...",
    "post_excerpt": "Short summary...",
    "post_status": "publish",
    "company_name": "TechNova",
    "company_logo": "",
    "location": "Remote",
    "job_type": "full_time",
    "salary_range": "$1,200 - $1,800/month",
    "experience_level": "junior",
    "application_url": "https://forms.gle/example",
    "deadline": "30/06/2026",
    "is_featured": true
  }
]</pre>
            </div>
        </div>
        <?php
    }

    private static function handle_import(): array
    {
        if (
            empty($_POST[self::NONCE_NAME]) ||
            !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST[self::NONCE_NAME])), self::NONCE_ACTION)
        ) {
            return self::error('Security check failed. Please reload the page and try again.');
        }

        if (empty($_FILES['jobs_json_file']) || !is_array($_FILES['jobs_json_file'])) {
            return self::error('No JSON file was uploaded.');
        }

        $file = $_FILES['jobs_json_file'];

        if (!empty($file['error'])) {
            return self::error('Upload failed with error code: ' . (int) $file['error']);
        }

        $filename = isset($file['name']) ? sanitize_file_name((string) $file['name']) : '';
        $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));

        if ($extension !== 'json') {
            return self::error('Please upload a .json file.');
        }

        $tmp_name = isset($file['tmp_name']) ? (string) $file['tmp_name'] : '';

        if (!$tmp_name || !is_uploaded_file($tmp_name)) {
            return self::error('The uploaded file could not be read.');
        }

        $contents = file_get_contents($tmp_name);

        if ($contents === false || trim($contents) === '') {
            return self::error('The uploaded JSON file is empty.');
        }

        $decoded = json_decode($contents, true);

        if (!is_array($decoded)) {
            return self::error('Invalid JSON file.');
        }

        $jobs = self::extract_jobs($decoded);

        if (!$jobs) {
            return self::error('No jobs were found in the JSON file.');
        }

        $update_existing = !empty($_POST['update_existing']);
        $created = 0;
        $updated = 0;
        $skipped = 0;
        $details = [];

        foreach ($jobs as $index => $job) {
            if (!is_array($job)) {
                $skipped++;
                $details[] = 'Row ' . ($index + 1) . ': skipped because it is not an object.';
                continue;
            }

            $imported = self::import_job($job, $update_existing);

            if ($imported['status'] === 'created') {
                $created++;
            } elseif ($imported['status'] === 'updated') {
                $updated++;
            } else {
                $skipped++;
            }

            if (!empty($imported['message'])) {
                $details[] = 'Row ' . ($index + 1) . ': ' . $imported['message'];
            }
        }

        return [
            'type' => 'notice-success',
            'message' => sprintf(
                'Import finished. Created: %d. Updated: %d. Skipped: %d.',
                $created,
                $updated,
                $skipped
            ),
            'details' => array_slice($details, 0, 20),
        ];
    }

    private static function extract_jobs(array $decoded): array
    {
        if (isset($decoded['jobs']) && is_array($decoded['jobs'])) {
            return $decoded['jobs'];
        }

        if (self::array_is_list($decoded)) {
            return $decoded;
        }

        return [];
    }

    private static function array_is_list(array $array): bool
    {
        if ($array === []) {
            return true;
        }

        return array_keys($array) === range(0, count($array) - 1);
    }

    private static function import_job(array $job, bool $update_existing): array
    {
        $title = self::string_value($job, ['post_title', 'title']);

        if ($title === '') {
            return [
                'status' => 'skipped',
                'message' => 'missing post_title.',
            ];
        }

        $slug = sanitize_title(self::string_value($job, ['post_name', 'slug']));

        if ($slug === '') {
            $slug = sanitize_title($title);
        }

        $existing = get_page_by_path($slug, OBJECT, 'jobs');
        $post_id = $existing ? (int) $existing->ID : 0;

        if ($post_id && !$update_existing) {
            return [
                'status' => 'skipped',
                'message' => 'slug already exists: ' . $slug,
            ];
        }

        $post_status = self::post_status(self::string_value($job, ['post_status', 'status'], 'publish'));
        $post_data = [
            'post_type' => 'jobs',
            'post_status' => $post_status,
            'post_title' => sanitize_text_field($title),
            'post_name' => $slug,
            'post_content' => wp_kses_post(self::string_value($job, ['post_content', 'content'])),
            'post_excerpt' => wp_kses_post(self::string_value($job, ['post_excerpt', 'excerpt'])),
        ];

        if ($post_id) {
            $post_data['ID'] = $post_id;
            $saved_id = wp_update_post($post_data, true);
            $status = 'updated';
        } else {
            $saved_id = wp_insert_post($post_data, true);
            $status = 'created';
        }

        if (is_wp_error($saved_id)) {
            return [
                'status' => 'skipped',
                'message' => $saved_id->get_error_message(),
            ];
        }

        self::save_fields((int) $saved_id, $job);

        return [
            'status' => $status,
            'message' => $status . ' "' . $title . '".',
        ];
    }

    private static function save_fields(int $post_id, array $job): void
    {
        $values = [
            'company_name' => sanitize_text_field(self::string_value($job, ['company_name'])),
            'company_logo' => esc_url_raw(self::string_value($job, ['company_logo'])),
            'location' => sanitize_text_field(self::string_value($job, ['location'])),
            'job_type' => self::select_value(self::string_value($job, ['job_type']), self::JOB_TYPES),
            'salary_range' => sanitize_text_field(self::string_value($job, ['salary_range'])),
            'experience_level' => self::select_value(self::string_value($job, ['experience_level']), self::EXPERIENCE_LEVELS),
            'application_url' => esc_url_raw(self::string_value($job, ['application_url'])),
            'deadline' => self::acf_date_value(self::string_value($job, ['deadline'])),
            'is_featured' => self::bool_value($job['is_featured'] ?? false) ? 1 : 0,
        ];

        foreach ($values as $name => $value) {
            $field_key = self::ACF_FIELD_KEYS[$name];

            if (function_exists('update_field')) {
                update_field($field_key, $value, $post_id);
            } else {
                update_post_meta($post_id, $name, $value);
                update_post_meta($post_id, '_' . $name, $field_key);
            }
        }
    }

    private static function string_value(array $source, array $keys, string $default = ''): string
    {
        foreach ($keys as $key) {
            if (isset($source[$key]) && !is_array($source[$key])) {
                return trim((string) $source[$key]);
            }
        }

        return $default;
    }

    private static function select_value(string $value, array $allowed): string
    {
        return in_array($value, $allowed, true) ? $value : '';
    }

    private static function post_status(string $status): string
    {
        $allowed = ['publish', 'draft', 'pending', 'private'];

        return in_array($status, $allowed, true) ? $status : 'publish';
    }

    private static function acf_date_value(string $date): string
    {
        if ($date === '') {
            return '';
        }

        if (preg_match('/^\d{8}$/', $date)) {
            return $date;
        }

        if (preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $date, $matches)) {
            return $matches[3] . $matches[2] . $matches[1];
        }

        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $date, $matches)) {
            return $matches[1] . $matches[2] . $matches[3];
        }

        return '';
    }

    private static function bool_value($value): bool
    {
        if (is_bool($value)) {
            return $value;
        }

        if (is_numeric($value)) {
            return (int) $value === 1;
        }

        if (is_string($value)) {
            return in_array(strtolower($value), ['1', 'true', 'yes', 'on'], true);
        }

        return false;
    }

    private static function error(string $message): array
    {
        return [
            'type' => 'notice-error',
            'message' => $message,
            'details' => [],
        ];
    }
}

Job_JSON_Importer::boot();
