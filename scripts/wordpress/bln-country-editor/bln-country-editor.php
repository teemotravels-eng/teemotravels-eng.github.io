<?php
/**
 * Plugin Name: Basically Locals — Country Guide Editor
 * Description: Applies the prepared country-guide edition to existing pages, with conflict checks and recoverable originals. No changes occur on activation.
 * Version: 1.1.0
 */
if (!defined('ABSPATH')) { exit; }
function bln_country_main($html) {
    if (!preg_match('/<main\b[^>]*class="tt-country-main"[\s\S]*?<\/main>/u', $html, $match)) { return null; }
    // The preceding release changed these two links through a display filter,
    // while some stored pages retain their original route-link text. Treat only
    // those known navigation variants as equivalent; keep every factual word.
    $main = preg_replace('/<a\b[^>]*href="\/dog-travel\/\?(?:from|to)=[^"]*"[^>]*>[\s\S]*?<\/a>/u', 'COUNTRY_DIRECTORY_LINK', $match[0]);
    $main = preg_replace('/<a\b[^>]*href="\/dog-travel\/"[^>]*>Browse country guides<\/a>/u', 'COUNTRY_DIRECTORY_LINK', $main);
    $text = html_entity_decode(strip_tags($main), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    return trim(preg_replace('/\s+/u', ' ', $text));
}
function bln_country_candidates() {
    $rows = require __DIR__ . '/country-edition.php';
    return is_array($rows) ? $rows : array();
}
function bln_country_target($row) {
    if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $row['slug'])) { return array(null, 'Invalid country slug'); }
    $post = get_page_by_path('dog-travel/' . $row['slug'], OBJECT, 'page');
    if (!$post || $post->post_type !== 'page' || $post->post_status !== 'publish') { return array(null, 'Published country page not found'); }
    if (bln_country_main($post->post_content) === null) { return array(null, 'Country content marker missing'); }
    if (hash('sha256', $row['content']) !== $row['sha256']) { return array(null, 'Prepared content checksum mismatch'); }
    if ($post->post_content === $row['content']) { return array($post, 'Already applied'); }
    $current = hash('sha256', bln_country_main($post->post_content));
    if (!hash_equals($row['previousMainSha256'], $current)) { return array(null, 'Content changed since preparation; preserved for review'); }
    return array($post, 'Ready');
}
function bln_country_apply($row) {
    list($post, $state) = bln_country_target($row);
    if (!$post || $state !== 'Ready') { return array('slug'=>$row['slug'], 'state'=>$state); }
    $backup = '_bln_country_before_international_v1';
    if (!metadata_exists('post', $post->ID, $backup)) {
        add_post_meta($post->ID, $backup, array('content'=>$post->post_content, 'modified'=>$post->post_modified_gmt, 'saved'=>gmdate('c')), true);
    }
    $result = wp_update_post(wp_slash(array('ID'=>$post->ID, 'post_content'=>$row['content'])), true);
    if (is_wp_error($result)) { return array('slug'=>$row['slug'], 'state'=>'Update failed: ' . $result->get_error_message()); }
    $saved = get_post($post->ID);
    if (bln_country_main($saved->post_content) !== bln_country_main($row['content'])) {
        return array('slug'=>$row['slug'], 'state'=>'Saved content differs; inspect revision before continuing');
    }
    update_post_meta($post->ID, '_bln_country_international_v1_sha256', hash('sha256', $saved->post_content));
    return array('slug'=>$row['slug'], 'state'=>'Updated', 'id'=>$post->ID);
}
add_action('admin_menu', function() {
    add_management_page('Country guide edition', 'Country guide edition', 'manage_options', 'bln-country-edition', 'bln_country_admin');
    add_management_page('Country publication review', 'Country publication review', 'manage_options', 'bln-country-publication', 'bln_country_publication_admin');
});
function bln_country_publication_admin() {
    if (!current_user_can('manage_options')) { wp_die('Not authorized'); }
    $plan = require __DIR__ . '/publication-plan.php'; $messages=array(); $next=null;
    if ($_SERVER['REQUEST_METHOD']==='POST') {
        check_admin_referer('bln_country_publication');
        $start=max(0,intval($_POST['offset']??0));
        foreach(array_slice($plan,$start,20) as $item) {
            $post=get_page_by_path('dog-travel/'.$item['slug'],OBJECT,'page');
            if (!$post || $post->post_type!=='page' || bln_country_main($post->post_content)===null) { $messages[]='Stopped: unexpected page '.$item['slug']; break; }
            if ($post->post_status!==$item['status']) {
                if (!metadata_exists('post',$post->ID,'_bln_country_status_before_review')) {add_post_meta($post->ID,'_bln_country_status_before_review',$post->post_status,true);}
                $result=wp_update_post(array('ID'=>$post->ID,'post_status'=>$item['status']),true);
                if (is_wp_error($result)) {$messages[]='Stopped: '.$item['slug'];break;}
            }
            $messages[]=$item['slug'].': '.($item['status']==='draft'?'Saved as draft':'Published guide retained');
        }
        if (!array_filter($messages,function($x){return str_starts_with($x,'Stopped:');}) && $start+count($messages)<count($plan)) {$next=$start+count($messages);}
    }
    $published=0;$draft=0;$remaining=0;
    foreach($plan as $item) {
        $post=get_page_by_path('dog-travel/'.$item['slug'],OBJECT,'page');
        if ($post && $post->post_status==='publish'){$published++;}
        if ($post && $post->post_status==='draft'){$draft++;}
        if (!$post || $post->post_status!==$item['status']){$remaining++;}
    }
    echo '<div class="wrap"><h1>Country publication review</h1><p>Keep only Argentina, Canada, Chile, Ecuador and Japan public. Save the other country guides as drafts for later research. No content or URLs are deleted.</p>';
    foreach($messages as $message){echo '<p>'.esc_html($message).'</p>';}
    echo '<p><strong id="bln-publication-count">'.intval($published).' public · '.intval($draft).' drafts · '.intval($remaining).' remaining</strong></p>';
    if($remaining) {
        echo '<form method="post">';wp_nonce_field('bln_country_publication');
        echo '<input type="hidden" name="offset" value="'.intval($next??0).'"><button class="button button-primary" name="apply_publication" value="1">'.($next!==null?'Continue publication review':'Apply publication review').'</button></form>';
    } else {echo '<p id="bln-publication-complete">Publication review complete. Five guides public; 211 country drafts preserved.</p>';}
    echo '</div>';
}
function bln_country_admin() {
    if (!current_user_can('manage_options')) { wp_die('Not authorized'); }
    $rows = bln_country_candidates(); $messages = array(); $next = null;
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_admin_referer('bln_country_edition');
        if (isset($_POST['bln_apply'])) {
            $start = max(0, intval($_POST['offset'] ?? 0));
            foreach (array_slice($rows, $start, 10) as $row) {
                $result = bln_country_apply($row); $messages[] = $result;
                if (!in_array($result['state'], array('Updated','Already applied'), true)) { break; }
            }
            $failed = array_filter($messages, function($x){return !in_array($x['state'],array('Updated','Already applied'),true);});
            if (!$failed && $start + count($messages) < count($rows)) { $next = $start + count($messages); }
        }
    }
    echo '<div class="wrap"><h1>Country guide edition</h1><p>Rewrites the existing country pages with clearer sections and named departure-country conditions. Limited evidence stays labeled as limited. It does not certify worldwide coverage.</p><p>Only page content changes. URLs, publication status, author and SEO settings are preserved. An original-content backup is kept on each page.</p>';
    foreach ($messages as $m) { echo '<p><strong>'.esc_html($m['slug']).'</strong>: '.esc_html($m['state']).'</p>'; }
    $ready=0; $applied=0; $blocked=0;
    echo '<table class="widefat striped"><thead><tr><th>Country</th><th>Editorial coverage</th><th>Update check</th></tr></thead><tbody>';
    foreach ($rows as $row) {
        list($post,$state)=bln_country_target($row);
        if ($state==='Ready') {$ready++;} elseif ($state==='Already applied') {$applied++;} else {$blocked++;}
        echo '<tr><td>'.esc_html($row['slug']).'</td><td>'.esc_html($row['coverage']).'</td><td>'.esc_html($state).'</td></tr>';
    }
    echo '</tbody></table><p><strong>'.intval($ready).' ready · '.intval($applied).' applied · '.intval($blocked).' need review</strong></p>';
    if ($next !== null) {
        echo '<p>Batch saved. Continue with the next ten country pages.</p><form method="post">'; wp_nonce_field('bln_country_edition');
        echo '<input type="hidden" name="offset" value="'.intval($next).'"><button class="button button-primary" name="bln_apply" value="1">Continue next batch</button></form>';
    } elseif (!$blocked && $ready) {
        echo '<form method="post">'; wp_nonce_field('bln_country_edition');
        echo '<input type="hidden" name="offset" value="0"><button class="button button-primary" name="bln_apply" value="1">Apply prepared country edition</button></form>';
    } elseif (!$ready && !$blocked) { echo '<p id="bln-country-complete"><strong>All prepared country pages have been applied.</strong></p>'; }
    echo '</div>';
}
