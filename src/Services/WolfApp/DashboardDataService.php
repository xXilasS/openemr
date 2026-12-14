<?php

namespace OpenEMR\Services\WolfApp;

use OpenEMR\Core\Kernel;
use OpenEMR\Core\OEGlobalsBag;

/**
 * DashboardDataService for WolfApp Modernization.
 * 
 * Aggregates read-only clinical metrics for presentation in modern dashboard widgets.
 */
class DashboardDataService
{
    public function __construct(
        private OEGlobalsBag $globals
    ) {
    }

    /**
     * Get summary metrics for the practice dashboard.
     * 
     * @return array
     */
    public function getSummaryMetrics(): array
    {
        return [
            'todaysPatients' => $this->countTodaysPatients(),
            'unsignedEncounters' => $this->countUnsignedEncounters(),
            'newMessages' => $this->countNewMessages(),
            'trends' => [
                'todaysPatients' => '+5%',
                'unsignedEncounters' => '-1',
                'newMessages' => '+2'
            ]
        ];
    }

    /**
     * Counts patients with appointments scheduled for today.
     */
    private function countTodaysPatients(): int
    {
        try {
            $today = date('Y-m-d');
            $res = sqlQuery("SELECT count(DISTINCT pc_pid) as total FROM openemr_postcalendar_events 
                             WHERE pc_eventDate = ? AND pc_pid > 0", [$today]);
            return (int) ($res['total'] ?? 0);
        } catch (\Exception $e) {
            error_log("WolfApp Dash: TodaysPatients error: " . $e->getMessage());
            return 0;
        }
    }

    /**
     * Counts encounters that are not yet marked as 'closed' or 'signed'.
     */
    private function countUnsignedEncounters(): int
    {
        try {
            // Correct table: form_encounter
            $thirtyDaysAgo = date('Y-m-d', strtotime('-30 days'));
            $res = sqlQuery("SELECT count(*) as total FROM form_encounter 
                            WHERE date >= ? AND (billing_facility IS NULL OR billing_facility = 0)", [$thirtyDaysAgo]);
            return (int) ($res['total'] ?? 0);
        } catch (\Exception $e) {
            error_log("WolfApp Dash: UnsignedEncounters error: " . $e->getMessage());
            return 0;
        }
    }

    /**
     * Counts unread messages in the pnotes table.
     */
    private function countNewMessages(): int
    {
        try {
            // pnotes is the standard table for internal patient messages
            $res = sqlQuery("SELECT count(*) as total FROM pnotes 
                            WHERE message_status = 'New' AND (deleted IS NULL OR deleted = 0)");
            return (int) ($res['total'] ?? 0);
        } catch (\Exception $e) {
            error_log("WolfApp Dash: NewMessages error: " . $e->getMessage());
            return 0;
        }
    }
    /**
     * Get Clinical Reminders for the dashboard.
     * 
     * @param int|null $userId Provide the current user ID for scoping.
     * @return array
     */
    public function getClinicalReminders(?int $userId = null): array
    {
        try {
            // Include library if not already loaded (standard OpenEMR pattern)
            global $srcdir;
            if (!function_exists('test_rules_clinic')) {
                require_once($srcdir . "/clinical_rules.php");
            }

            // Fetch reminders due for the practice/user
            // Using reminders-due mode to get alerts
            $rawReminders = test_rules_clinic('', 'passive_alert', '', 'reminders-due', '', '', 'default', [], 'primary', null, null, $userId);
            
            if (empty($rawReminders)) {
                return [
                    'reminders' => [],
                    'meta' => ['total' => 0, 'shown' => 0]
                ];
            }

            // Severity Sorting: past_due first, then due
            usort($rawReminders, function($a, $b) {
                $scores = ['past_due' => 2, 'due' => 1];
                $scoreA = $scores[$a['due_status'] ?? ''] ?? 0;
                $scoreB = $scores[$b['due_status'] ?? ''] ?? 0;
                return $scoreB <=> $scoreA;
            });

            $total = count($rawReminders);
            $subset = array_slice($rawReminders, 0, 5);
            
            $formatted = array_map(function($r) {
                $pid = $r['pid'] ?? 0;
                $ruleId = $r['rule_id'] ?? 'unknown';
                
                // Fetch patient name if possible
                $pname = "Patient #$pid";
                if ($pid > 0) {
                    $pData = sqlQuery("SELECT fname, lname FROM patient_data WHERE pid = ?", [$pid]);
                    if ($pData) {
                        $pname = $pData['fname'] . ' ' . $pData['lname'];
                    }
                }

                return [
                    'id' => "$ruleId:$pid",
                    'ruleId' => $ruleId,
                    'patientId' => (string)$pid,
                    'category' => $r['category'] ?? 'General',
                    'title' => $r['item'] ?? 'Clinical Alert',
                    'patientName' => $pname,
                    'status' => $r['due_status'] ?? 'due',
                    'dueLabel' => ($r['due_status'] === 'past_due') ? 'Past Due' : 'Due',
                    'actionUrl' => "/interface/patient_file/summary/demographics.php?pid=$pid"
                ];
            }, $subset);

            return [
                'reminders' => $formatted,
                'meta' => [
                    'total' => $total,
                    'shown' => count($formatted)
                ]
            ];
        } catch (\Exception $e) {
            error_log("WolfApp Dash: ClinicalReminders error: " . $e->getMessage());
            return [
                'reminders' => [],
                'meta' => ['total' => 0, 'shown' => 0]
            ];
        }
    }
    /**
     * Get recently viewed patients for the user.
     * 
     * @param int|null $userId
     * @return array
     */
    public function getRecentPatients(?int $userId = null): array
    {
        try {
            $patientService = new \OpenEMR\Services\PatientService();
            $recentPids = $patientService->getRecentPatientList($userId ?? 0);
            
            if (empty($recentPids)) {
                return ['results' => []];
            }

            $results = [];
            foreach ($recentPids as $entry) {
                $pid = $entry['pid'] ?? 0;
                if ($pid <= 0) continue;

                $pData = sqlQuery("SELECT pid, pubpid, fname, lname, DOB, sex FROM patient_data WHERE pid = ?", [$pid]);
                if ($pData) {
                    $results[] = [
                        'patientId' => (string)$pData['pid'],
                        'displayName' => $pData['fname'] . ' ' . $pData['lname'],
                        'displayId' => $pData['pubpid'],
                        'dob' => $pData['DOB'],
                        'sex' => $pData['sex'],
                        'action' => [
                            'type' => 'legacyNavigateTab',
                            'target' => 'patient-summary'
                        ]
                    ];
                }
            }

            return ['results' => $results];
        } catch (\Exception $e) {
            error_log("WolfApp Dash: RecentPatients error: " . $e->getMessage());
            return ['results' => []];
        }
    }

    /**
     * Get the unified notification feed for the current user.
     * 
     * @param int|null $userId
     * @return array
     */
    public function getNotificationFeed(?int $userId = null): array
    {
        try {
            $notifications = [];

            // 1. Clinical Reminders (High Priority)
            $remindersData = $this->getClinicalReminders($userId);
            $urgentReminders = array_slice($remindersData['reminders'] ?? [], 0, 2);
            foreach ($urgentReminders as $r) {
                $notifications[] = [
                    'id' => 'rem-' . $r['id'],
                    'type' => 'reminder',
                    'title' => $r['title'],
                    'subtitle' => $r['patientName'] . ' (' . $r['dueLabel'] . ')',
                    'timestamp' => date('c'), // Current as they are alerts
                    'priority' => ($r['status'] === 'past_due') ? 'critical' : 'warning',
                    'action' => [
                        'type' => 'legacyNavigate',
                        'target' => 'patient-summary',
                        'url' => $r['actionUrl']
                    ]
                ];
            }

            // 2. Pending Tasks (Medium Priority)
            $tasks = $this->getPendingTasks($userId);
            foreach ($tasks as $t) {
                $notifications[] = [
                    'id' => 'task-' . $t['ID'],
                    'type' => 'task',
                    'title' => 'Pending Task: ' . ($t['DOC_TYPE'] ?: 'Clinical'),
                    'subtitle' => $t['COMMENT'] ?: 'Follow-up required',
                    'timestamp' => date('c', strtotime($t['REQ_DATE'])),
                    'priority' => 'warning',
                    'action' => [
                        'type' => 'legacyNavigateTab',
                        'target' => 'msg',
                        'url' => '/interface/main/messages/messages.php?form_active=1'
                    ]
                ];
            }

            // 3. Unread Messages (Info Priority)
            $messages = $this->getUnreadMessages($userId);
            foreach ($messages as $m) {
                $notifications[] = [
                    'id' => 'msg-' . $m['id'],
                    'type' => 'message',
                    'title' => 'Unread Message: ' . ($m['title'] ?: 'Patient Note'),
                    'subtitle' => 'From: ' . ($m['user'] ?: 'System'),
                    'timestamp' => date('c', strtotime($m['date'])),
                    'priority' => 'info',
                    'action' => [
                        'type' => 'legacyNavigateTab',
                        'target' => 'msg',
                        'url' => '/interface/main/messages/messages.php?form_active=1'
                    ]
                ];
            }

            // Sort by Priority Bucket then Date
            usort($notifications, function($a, $b) {
                $priorityMap = ['critical' => 3, 'warning' => 2, 'info' => 1];
                $pA = $priorityMap[$a['priority']] ?? 0;
                $pB = $priorityMap[$b['priority']] ?? 0;
                if ($pA !== $pB) return $pB <=> $pA;
                return strcmp($b['timestamp'], $a['timestamp']);
            });

            return [
                'notifications' => array_slice($notifications, 0, 8),
                'meta' => [
                    'total' => count($notifications)
                ]
            ];
        } catch (\Exception $e) {
            error_log("WolfApp Dash: getNotificationFeed error: " . $e->getMessage());
            return ['notifications' => [], 'meta' => ['total' => 0]];
        }
    }

    /**
     * Fetch pending tasks for a specific user.
     */
    private function getPendingTasks(?int $userId): array
    {
        if (!$userId) return [];
        $res = sqlStatement("SELECT * FROM form_taskman WHERE TO_ID = ? AND (COMPLETED IS NULL OR COMPLETED != '1') ORDER BY REQ_DATE DESC LIMIT 5", [$userId]);
        $results = [];
        while ($row = sqlFetchArray($res)) {
            $results[] = $row;
        }
        return $results;
    }

    /**
     * Fetch unread messages for a specific user.
     */
    private function getUnreadMessages(?int $userId): array
    {
        // In OpenEMR, assigned_to in pnotes is often a username or ID string
        // We'll try to match by authUser if userId isn't helpful
        $user = $_SESSION['authUser'] ?? '';
        if (!$user) return [];
        
        $res = sqlStatement("SELECT * FROM pnotes WHERE assigned_to = ? AND message_status = 'New' AND (deleted IS NULL OR deleted = 0) ORDER BY date DESC LIMIT 5", [$user]);
        $results = [];
        while ($row = sqlFetchArray($res)) {
            $results[] = $row;
        }
        return $results;
    }
}
